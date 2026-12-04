#!/usr/bin/env python3
"""A small deep research agent on the Intel Agent Toolkit.

It plans sub-questions, reads the sources inside an Agent Sandbox, stores the
passages in pgvector, then writes a brief with citations. Every model call goes
through the LiteLLM gateway, so it is screened by the guardrail, routed by the
Hybrid Router and traced in Langfuse without any code here.

Environment:
  BASE_URL           https://litellm.<domain>/v1
  TOKEN              a LiteLLM virtual key
  SSL_CERT_FILE      the toolkit CA certificate (self-signed TLS)
  DATABASE_URL       pgvector connection string
  ROUTER_AUTH_TOKEN  a Kubernetes ServiceAccount token for the sandbox router
  SANDBOX_URL        sandbox router address (default http://localhost:8080)

Usage:
  python research_agent.py "<question>" <url> [<url> ...]
"""
# --- [setup]
import base64, json, os, sys, uuid

import psycopg
from openai import OpenAI
from k8s_agent_sandbox import SandboxClient
from k8s_agent_sandbox.models import SandboxDirectConnectionConfig

CHAT_MODEL = os.environ.get("CHAT_MODEL", "hybrid-router")   # the router picks the real model
EMBED_MODEL = os.environ.get("EMBED_MODEL", "bge-base-en")   # 768-dimension embeddings
llm = OpenAI(base_url=os.environ["BASE_URL"], api_key=os.environ["TOKEN"])


def ask(system, user, max_tokens=800):
    """One chat call through the gateway."""
    r = llm.chat.completions.create(
        model=CHAT_MODEL, max_tokens=max_tokens,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}])
    return (r.choices[0].message.content or "").strip()


# --- [plan]
def plan(question, n=3):
    """Break the question into a few specific sub-questions."""
    text = ask("You plan research. Reply with a JSON list of strings and nothing else.",
               f"Break this question into {n} specific sub-questions:\n{question}", 300)
    try:
        subs = json.loads(text[text.index("["): text.rindex("]") + 1])
        return [str(s) for s in subs][:n] or [question]
    except ValueError:            # the model did not return a list: research the question as it is
        return [question]


# --- [gather]
# Runs inside the sandbox: fetch one page and print its visible text.
FETCH = r'''
import base64, html.parser, sys, urllib.request
class Text(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(); self.out = []; self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"): self.skip += 1
    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip: self.skip -= 1
    def handle_data(self, data):
        if not self.skip and data.strip(): self.out.append(data.strip())
url = base64.b64decode(sys.argv[1]).decode()
req = urllib.request.Request(url, headers={"User-Agent": "research-agent"})
raw = urllib.request.urlopen(req, timeout=30).read(2000000).decode("utf-8", "replace")
p = Text(); p.feed(raw); print(" ".join(p.out)[:60000])
'''


def gather(urls):
    """Read every source inside one sandbox, so untrusted pages never touch this machine."""
    client = SandboxClient(connection_config=SandboxDirectConnectionConfig(
        api_url=os.environ.get("SANDBOX_URL", "http://localhost:8080")))
    sandbox = client.create_sandbox(warmpool="python-pool", namespace="agent-sandbox-system")
    sandbox.connector.session.headers["Authorization"] = f"Bearer {os.environ['ROUTER_AUTH_TOKEN']}"
    script = base64.b64encode(FETCH.encode()).decode()
    pages = {}
    try:
        for url in urls:
            arg = base64.b64encode(url.encode()).decode()
            # commands.run starts without a shell, so wrap the pipe in sh -c
            r = sandbox.commands.run(f'sh -c "echo {script} | base64 -d | python3 - {arg}"')
            if (r.stdout or "").strip():
                pages[url] = r.stdout
            else:
                print(f"  skipped {url}: {(getattr(r, 'stderr', '') or '').strip()[-200:]}", file=sys.stderr)
    finally:
        sandbox.terminate()
    return pages


# --- [memory]
def embed(texts):
    r = llm.embeddings.create(model=EMBED_MODEL, input=texts)
    return [d.embedding for d in r.data]


def vec(v):
    return "[" + ",".join(f"{x:.6f}" for x in v) + "]"


def remember(db, run, pages, size=1200):
    """Chunk each page, embed the chunks and store them in pgvector."""
    db.execute("CREATE TABLE IF NOT EXISTS research_chunks ("
               "id bigserial PRIMARY KEY, run text, url text, chunk text, embedding vector(768))")
    for url, text in pages.items():
        chunks = [text[i:i + size] for i in range(0, len(text), size)][:40]
        for i in range(0, len(chunks), 16):
            batch = chunks[i:i + 16]
            for chunk, e in zip(batch, embed(batch)):
                db.execute("INSERT INTO research_chunks (run, url, chunk, embedding) "
                           "VALUES (%s, %s, %s, %s::vector)", (run, url, chunk, vec(e)))
    db.commit()


def recall(db, run, query, k=4):
    """The k passages closest in meaning to the query."""
    return db.execute("SELECT url, chunk FROM research_chunks WHERE run = %s "
                      "ORDER BY embedding <=> %s::vector LIMIT %s",
                      (run, vec(embed([query])[0]), k)).fetchall()


# --- [synthesise]
def research(question, urls):
    run = uuid.uuid4().hex[:8]
    subs = plan(question)
    print(f"plan: {len(subs)} sub-questions", file=sys.stderr)
    pages = gather(urls)
    if not pages:
        sys.exit("No source could be read.")
    print(f"gathered: {len(pages)} of {len(urls)} sources", file=sys.stderr)

    sources, notes = [], []
    with psycopg.connect(os.environ["DATABASE_URL"]) as db:
        remember(db, run, pages)
        for sub in subs:
            passages = []
            for url, chunk in recall(db, run, sub):
                if url not in sources:
                    sources.append(url)
                passages.append(f"[{sources.index(url) + 1}] {chunk}")
            answer = ask("Answer only from the numbered passages and cite them as [n]. "
                         "If they do not answer the question, say so.",
                         f"Question: {sub}\n\nPassages:\n" + "\n\n".join(passages), 500)
            notes.append(f"## {sub}\n{answer}")

    report = ask("You write concise research briefs. Keep every [n] citation. "
                 "Do not add facts that are not in the notes.",
                 f"Question: {question}\n\nNotes:\n" + "\n\n".join(notes), 1200)
    return report + "\n\nSources\n" + "\n".join(f"[{i + 1}] {u}" for i, u in enumerate(sources))


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit('usage: research_agent.py "<question>" <url> [<url> ...]')
    print(research(sys.argv[1], sys.argv[2:]))
