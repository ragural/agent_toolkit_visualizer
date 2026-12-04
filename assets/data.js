/* Intel Agent Toolkit explainer — content model.
   Text supports `code` and **bold**. Every Intel differentiator is tagged:
     k:'fact' = stated in the repos (s = source file)
     k:'pos'  = positioning added for this site, not a repo claim
   Source prefixes: at = intel/agent-toolkit, tm = intel/toolkit-manager (Toolkit Manager, formerly enterprise-ai-solutions),
                    inf = intel/enterprise-inference (Inference Toolkit) */
window.ATK = (function () {
  const meta = {
    snapshot: 'Repos read on 29 Nov 2026: agent-toolkit @ b3a2959 (20 Nov), toolkit-manager (formerly enterprise-ai-solutions) @ 7761aee (26 Nov, v1.1.0), enterprise-inference @ 8389f47 (24 Nov).',
    repos: {
      at: { name: 'intel/agent-toolkit', url: 'https://github.com/intel/agent-toolkit', blob: 'https://github.com/intel/agent-toolkit/blob/main/' },
      tm: { name: 'intel/toolkit-manager', url: 'https://github.com/intel/toolkit-manager', blob: 'https://github.com/intel/toolkit-manager/blob/main/' },
      inf: { name: 'intel/enterprise-inference', url: 'https://github.com/intel/enterprise-inference', blob: 'https://github.com/intel/enterprise-inference/blob/main/' }
    }
  };

  const links = [
    { label: 'Intel Inference Microservices catalog', url: 'https://swcatalog.intel.com/developers/inference-microservices', note: 'The model images behind the default `iims` serving runtime.' },
    { label: 'intel/agent-toolkit', url: meta.repos.at.url, note: 'Agent layer: memory, sandboxes, KubeRay, Docker Compose, docs.' },
    { label: 'intel/toolkit-manager (Toolkit Manager)', url: meta.repos.tm.url, note: 'The installer plus the infrastructure and platform layers. Formerly `intel/enterprise-ai-solutions`; the old address still resolves.' },
    { label: 'intel/enterprise-inference (Inference Toolkit)', url: meta.repos.inf.url, note: 'Gateway, model serving, LiteLLM, Langfuse, model-manager.' },
    { label: 'Agent Toolkit quick start', url: meta.repos.at.blob + 'docs/README.md', note: 'Deployment options and feature guides.' }
  ];

  const blocks = [
    { id: 'gateway', n: 1, name: 'API gateway & access control', short: 'Gateway & policy', provider: 'LiteLLM · Envoy Gateway · Keycloak',
      line: 'One governed front door for every agent, tool and application.',
      tech: [
        { name: "Intel AMX for the guard model", st: 'avail', note: "The content-safety guard model is served on Xeon CPU in bfloat16, on AMX-labelled nodes.", c: 'model-manager', cfg: 'require_amx' },
        { name: "Intel QAT at the Envoy gateway", st: 'soon', note: "Offload of TLS handshakes and encryption at the edge gateway.", c: 'edge', url: 'https://www.envoyproxy.io/docs/envoy/latest/api-v3/extensions/private_key_providers/qat/v3alpha/qat.proto' }
      ] },
    { id: 'routing', n: 2, name: 'Inference & intelligent routing', short: 'Inference & routing', provider: 'Hybrid Router · Envoy AI Gateway · Intel Inference Microservices · vLLM · SGLang · OpenVINO',
      line: 'Each request goes to the smallest capable model on the right compute.',
      tech: [
        { name: "Intel AMX", st: 'avail', note: "Model pods are scheduled only on nodes with the AMX label (`require_amx: true`) and serve in bfloat16.", c: 'model-manager', cfg: 'require_amx' },
        { name: "NRI balloon policy", st: 'avail', note: "NUMA-aware pinning of each model to its own physical cores.", c: 'nri', cfg: 'kubernetes_cpu_policy' },
        { name: "Speculative decoding", st: 'avail', note: "Draft-model variants in the catalog, such as `qwen3-coder-30b-specdec`.", c: 'runtimes', cfg: 'draft_model_id' },
        { name: "Intel Inference Microservices", st: 'avail', note: "Default runtime, with Intel-validated profiles per model and tensor-parallel size.", c: 'runtimes', cfg: 'runtime (per model)' },
        { name: "OpenVINO Model Server", st: 'avail', note: "INT4 and INT8 models in OpenVINO IR.", c: 'runtimes', cfg: 'runtime (per model)' },
        { name: "Tensor parallelism across NUMA nodes", st: 'avail', note: "One model split over 1, 2 or 4 NUMA nodes, chosen from detected topology.", c: 'runtimes', cfg: '--tensor-parallel-size' },
        { name: "KVShrink with Intel IAA", st: 'soon', note: "KV-cache footprint reduction using IAA.", c: 'runtimes', url: 'https://www.intel.com/content/www/us/en/products/docs/accelerator-engines/in-memory-analytics-accelerator.html' },
        { name: "GPU serving (vllm-cuda)", st: 'avail', note: "The inference layer's catalog ships a vLLM engine for NVIDIA GPUs; a model selects it as its runtime and sits behind the same gateway as the Xeon models.", c: 'vllm', cfg: 'runtimes.vllm-cuda' },
        { name: "Intel Arc GPU serving (vllm-xpu)", st: 'soon', note: "The runtime exists in the inference layer; the Agent Toolkit lists Arc deployment as not in this release.", c: 'runtimes', url: 'https://github.com/intel/agent-toolkit/blob/main/docs/intel-arc-xpu-deployment.md' }
      ] },
    { id: 'tools', n: 3, name: 'Actions & tools', short: 'Actions & tools', provider: 'MCP · KubeRay (optional)',
      line: 'How agents reach APIs, data and parallel compute.',
      tech: [] },
    { id: 'sandbox', n: 4, name: 'Code execution & sandbox', short: 'Sandbox', provider: 'Agent Sandbox · Kata Containers · OpenShell',
      line: 'Agent-written code runs in a disposable, isolated pod or microVM.',
      tech: [
        { name: "Intel VT-x microVM isolation", st: 'avail', note: "Kata Containers on Firecracker or QEMU, one guest kernel per sandbox. Opt-in switch.", c: 'kata', cfg: 'kata_containers_enabled' },
        { name: "Intel TDX", st: 'soon', note: "Confidential, hardware-isolated sandboxes.", c: 'kata', url: 'https://www.intel.com/content/www/us/en/developer/tools/trust-domain-extensions/overview.html' },
        { name: "Intel IAA compression", st: 'soon', note: "Compression offload for sandbox data.", c: 'agent-sandbox', url: 'https://www.intel.com/content/www/us/en/products/docs/accelerator-engines/in-memory-analytics-accelerator.html' }
      ] },
    { id: 'memory', n: 5, name: 'Memory, state & context', short: 'Memory & state', provider: 'Redis Stack · PostgreSQL + pgvector',
      line: 'Short-term session state and long-term semantic memory.',
      tech: [
        { name: "Intel IAA", st: 'soon', note: "Compression and analytics offload for the memory stores.", c: 'redis', url: 'https://www.intel.com/content/www/us/en/products/docs/accelerator-engines/in-memory-analytics-accelerator.html' },
        { name: "Intel SVS (Scalable Vector Search)", st: 'soon', note: "Intel's vector search library. Not deployed by the toolkit today: long-term memory ships as upstream pgvector.", c: 'pgvector', url: 'https://github.com/intel/ScalableVectorSearch' }
      ] },
    { id: 'observe', n: 6, name: 'Observability & telemetry', short: 'Observability', provider: 'Langfuse · Prometheus · Grafana · Loki · Tempo',
      line: 'Every token, latency and agent step is captured and queryable.',
      tech: [
        { name: "Xeon tuning preflight", st: 'avail', note: "Checks CPU governor, transparent huge pages and NUMA topology on every node.", c: 'validate', cfg: 'node_preflight_enabled' },
        { name: "CPU feature and pinning validation", st: 'avail', note: "Confirms the NRI policy and the AMX and AVX-512 node labels after install.", c: 'validate', cfg: 'snippet' }
      ] },
    { id: 'deploy', n: 7, name: 'Deployment & orchestration', short: 'Deploy & operate', provider: 'Toolkit Manager · Kubernetes · Helm · Docker Compose',
      line: 'One command installs the stack in dependency order and tears it down again.',
      tech: [
        { name: "Node Feature Discovery labels", st: 'avail', note: "AMX and AVX-512 capabilities are labelled on every node for scheduling.", c: 'nri', cfg: 'nfd_enabled' },
        { name: "Xeon kubelet CPU and NUMA tuning", st: 'avail', note: "Applied by `kubernetes_accelerator: cpu`.", c: 'nri', cfg: 'kubernetes_accelerator' },
        { name: "Intel GPU device plugin", st: 'avail', note: "Installed by the platform layer on nodes that have an Intel GPU.", c: 'platform', cfg: 'intel_gpu_plugin_enabled' },
        { name: "OpenVINO engine in Docker Compose", st: 'avail', note: "`serving_engine=openvino` for single-machine deployments.", c: 'compose', cfg: 'serving_engine' },
        { name: "Rack-scale fabric with Intel E810 NICs", st: 'soon', note: "Documented in the repository and marked not in this release.", c: 'kubernetes', url: 'https://github.com/intel/agent-toolkit/blob/main/docs/rack-scale-deployment.md' }
      ] }
  ];

  const components = [
    /* ───────────── 1. Gateway ───────────── */
    {
      id: 'litellm', name: 'LiteLLM GenAI Gateway', block: 'gateway', repo: 'inf', status: 'on',
      tagline: 'The OpenAI-compatible front door: virtual keys, budgets, caching, guardrails and tracing.',
      what: 'LiteLLM is the proxy every agent talks to at `https://litellm.<domain>/v1`. It checks the caller\'s virtual key, applies rate limits and budgets, screens the prompt with the content-safety guardrail, serves cached answers from Valkey, forwards to the model through the internal AI gateway, and sends a trace to Langfuse.',
      why: 'Agents multiply callers: every agent, sandbox and tool needs its own credential, spend limit and audit trail. LiteLLM gives that per-key control behind one OpenAI-compatible API, so any framework works unchanged and local Xeon models sit beside cloud models on the same endpoint.',
      biz: [
        'One endpoint and one key format for every team, framework and model, which removes per-team integration work.',
        'Spend control per agent: each virtual key carries its own model allow-list and budget.',
        'Cloud and on-prem models are interchangeable behind the gateway, so a model choice is never a rewrite.'
      ],
      config: {
        sw: 'auth_type: "litellm_vkey"', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['auth_type', '"litellm_vkey"', 'Agent Toolkit default. `"jwt"` switches to Keycloak tokens on `inference.<domain>` with no LiteLLM in the path.'],
          ['litellm_version', 'v1.105.1', 'Non-root upstream image `ghcr.io/berriai/litellm-non_root`.'],
          ['litellm_public_paths', '[]', 'Paths published at the gateway. Empty publishes all, so the admin UI and key API are reachable (LiteLLM keeps its own auth).'],
          ['litellm_rate_limit_requests', '600 / Minute', 'Per client IP, enforced at the edge gateway (`litellm_rate_limit_enabled: true`).'],
          ['litellm_cache_enabled / litellm_cache_ttl', 'true / 600', 'Response cache in Valkey, 10-minute TTL.'],
          ['litellm_allowed_namespaces', 'gateway, litellm, agent-sandbox, ray', 'Mesh namespaces LiteLLM admits. Add your own agent namespace here.'],
          ['litellm_allow_pod_network', '= openshell_enabled', 'Lets sandboxes outside the Istio mesh reach LiteLLM on its API port.']
        ],
        snippet: `# Read the master key, then mint a virtual key for an agent
export KUBECONFIG=$PWD/env/local/kubeconfig.yaml
MK=$(kubectl get secret litellm-master-key -n litellm \\
      -o jsonpath='{.data.master_key}' | base64 -d)

curl -s https://litellm.<domain>/v1/models -H "Authorization: Bearer $MK"
# -> includes qwen2-5-coder-14b and hybrid-router`
      },
      connect: [
        ['External API', 'https://litellm.<base_domain_name>/v1'],
        ['In-cluster service', 'litellm.litellm.svc:4000'],
        ['Master key', 'Secret litellm-master-key in namespace litellm'],
        ['Docker Compose', 'http://localhost:4000 (UI at /ui)']
      ],
      intel: [
        { k: 'fact', t: 'The Agent Toolkit selects LiteLLM mode by default so that virtual keys, the guardrail, Langfuse tracing and the OpenShell provider all work out of the box.', s: 'at:config.yaml' },
        { k: 'fact', t: 'Supported model APIs behind the gateway: OpenAI, Anthropic Claude, Google Gemini, SambaNova, and local models via vLLM or SGLang.', s: 'at:README.md' },
        { k: 'pos', t: 'The gateway is a CPU workload. Putting it on the same Xeon nodes as the models keeps authentication, policy and routing next to inference with no accelerator involved.' }
      ],
      swap: 'Set `auth_type: "jwt"` to drop LiteLLM and use Keycloak JWTs on the Envoy gateway directly. Any OpenAI-compatible gateway can front the same model endpoints.',
      notes: ['Use the master key only for administration. Give agents and applications a virtual key.'],
      src: ['at:config.yaml', 'inf:docs/reference/request-flow.md', 'tm:docs/getting-started/agent-toolkit.md']
    },
    {
      id: 'edge', name: 'Envoy Gateway (edge)', block: 'gateway', repo: 'tm', status: 'on',
      tagline: 'TLS termination and deny-by-default access at the cluster edge.',
      what: '`eg-gateway` is the only component with an external IP. It terminates TLS, routes by hostname (`litellm.`, `langfuse.`, `grafana.`, `keycloak.`) and enforces a deny-by-default `SecurityPolicy`: a route without its own policy needs a Keycloak token.',
      why: 'A single hardened entry point is simpler to audit than a load balancer per service. Kubernetes Gateway API also makes tenant, version and canary routing a `kubectl apply`, not a stack change.',
      biz: [
        'One public surface to secure, certify and monitor.',
        'New tenants or applications are added with routing rules, not new infrastructure.'
      ],
      config: {
        sw: 'always installed', file: 'env/<name>/global_config.yaml',
        rows: [
          ['base_domain_name', '"inteltoolkits.ai"', 'Root of every URL the stack publishes.'],
          ['routing_mode', '"subdomain"', '`subdomain` gives a host per service; `path` puts apps on one origin.'],
          ['gateway_tls_mode', '"selfsigned"', '`custom` takes your certificate, key and optional CA file.'],
          ['gateway_request_timeout', '"600s"', 'Raised from Envoy\'s 15s default, which is too short for LLM responses.'],
          ['metallb_ip_range', 'auto-detected', 'LoadBalancer address range on bare metal.']
        ],
        snippet: `# global_config.yaml
base_domain_name: "ai.example.com"
gateway_tls_mode: "custom"
gateway_tls_cert_file: "/path/to/cert.pem"
gateway_tls_key_file:  "/path/to/key.pem"`
      },
      connect: [['Gateway', 'Gateway/eg-gateway in envoy-gateway-system'], ['Self-signed CA', 'env/<name>/logs/toolkit-manager-ca.crt']],
      intel: [
        { k: 'fact', t: 'MetalLB assigns the gateway an external IP from real node addresses, so the stack runs on bare-metal Xeon servers without a cloud load balancer.', s: 'tm:docs/overview/meet.md' },
        { k: 'pos', t: 'Bare-metal ingress is what makes a fully on-premises or air-gapped deployment practical.' }
      ],
      swap: 'On a cluster you already run, set `metallb_enabled: false` and `cert_manager_enabled: false` to keep your own load balancer and certificates.',
      notes: ['The certificate must cover every subdomain in use: `litellm.`, `langfuse.`, and `vllm-sr.` if the semantic router dashboard is on.'],
      src: ['tm:configs/defaults/global_config.yaml', 'inf:docs/reference/request-flow.md', 'at:docs/prerequisites.md']
    },
    {
      id: 'keycloak', name: 'Keycloak & the agent realm', block: 'gateway', repo: 'tm', status: 'on',
      tagline: 'Identity for people and services, with a dedicated realm for agents.',
      what: 'Keycloak is the OIDC provider for the platform. People sign in to Grafana, Langfuse and Headlamp through it. The Agent Toolkit adds its own realm, `agent-toolkit`, through the `keycloak_agent_config` role.',
      why: 'Enterprises already run OIDC. Keeping human sign-in on a standard identity provider, separate from the API keys agents use, gives clean separation of who administers the platform and what each agent may call.',
      biz: [
        'Single sign-on across every operations console.',
        'Plugs into existing enterprise identity instead of creating another user store.'
      ],
      config: {
        sw: 'keycloak_agent_config_enabled', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['keycloak_agent_realm', '"agent-toolkit"', 'Realm created for the agent layer.'],
          ['keycloak_agent_config_enabled', 'on', 'Default follows `keycloak_enabled`; in LiteLLM mode set `keycloak_enabled: true` for the realm.'],
          ['openshell_oidc_issuer', '""', 'Optional: point OpenShell user login at a Keycloak realm URL.'],
          ['keycloak_platform_bootstrap_admin_mfa', 'optional', 'Makes `platform-admin` enrol OTP at first login.']
        ],
        snippet: `# First platform admin (temporary password, changed at first login)
kubectl -n keycloak get secret platform-bootstrap-admin \\
  -o jsonpath='{.data.value}' | base64 -d`
      },
      connect: [['Console', 'https://keycloak.<base_domain_name>'], ['Realms', 'platform (operators), inference (API clients), agent-toolkit (agents)']],
      intel: [
        { k: 'fact', t: 'Members of `platform-admins` become Grafana Admins; every other user is a Viewer, re-evaluated at each login.', s: 'tm:docs/configuration/observability.md' },
        { k: 'pos', t: 'No Intel-specific tuning here. The value is that identity arrives pre-wired to the gateway and consoles.' }
      ],
      swap: 'Bring your own OIDC provider for OpenShell login, or run API access entirely on LiteLLM virtual keys.',
      notes: ['A Keycloak JWT expires after 15 minutes by default, so long-running agents are easier with a LiteLLM virtual key.'],
      src: ['at:roles/keycloak_agent_config/defaults/main.yaml', 'at:components.yaml', 'tm:docs/reference/architecture.md']
    },
    {
      id: 'guardrails', name: 'Content-safety guardrail', block: 'gateway', repo: 'inf', status: 'on',
      tagline: 'A small guard model screens every chat request before it reaches the main model.',
      what: 'With LiteLLM on, a `content_safety` guardrail runs on LiteLLM\'s `pre_call` hook. It sends the prompt to a dedicated guard model, `Qwen/Qwen3Guard-Gen-0.6B`, served by its own lightweight CPU vLLM instance. Unsafe requests stop at the gateway.',
      why: 'Autonomous agents generate their own prompts, so screening has to be enforced centrally and cannot rely on each application. Running the guard on-prem keeps screened content inside the perimeter.',
      biz: [
        'Policy is enforced once, at the gateway, for every agent and team.',
        'Fail-closed design: an outage or a format change in the guard never silently disables moderation.',
        'Prompts being screened never leave your infrastructure.'
      ],
      config: {
        sw: 'guardrails_enabled', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['guardrails_enabled', 'on with LiteLLM', '`false` skips the guard model and the registration.'],
          ['guardrail_model', '"qwen3guard"', 'Catalog name of the guard model. The registered guardrail keeps the name `content_safety` whatever model is behind it.'],
          ['guard_block_on_controversial', 'false', 'Also block the advisory `Controversial` label. Off because it rejects a lot of legitimate traffic.'],
          ['guard_max_tokens', '32', 'Verdicts are a few tokens; a larger cap only lengthens the blocking hook.'],
          ['guard_timeout', '60', 'Seconds. LiteLLM clamps this to 60.'],
          ['guardrail_service_url', 'derived', 'Override to screen against an OpenAI-compatible guard elsewhere.']
        ],
        snippet: `# A blocked request is an HTTP 500 with the reason in error.message:
# "Custom code guardrail execution failed: Blocked by the
#  content-safety guardrail: unsafe content (categories: ...)"

# Check guard and served model have the same context window
kubectl exec -n llm-inference deploy/qwen3guard-kserve -c main -- \\
  python3 -c "import json,urllib.request; print([m['max_model_len'] for m in \\
  json.load(urllib.request.urlopen('http://localhost:8000/v1/models'))['data']])"`
      },
      connect: [['Guard model', 'qwen3guard in namespace llm-inference'], ['Registration', 'LiteLLM /guardrails API, stored in the LiteLLM database']],
      intel: [
        { k: 'fact', t: 'The guard model runs on CPU as a second vLLM release, sized from the node topology the same way the served models are.', s: 'at:docs/guardrails.md' },
        { k: 'fact', t: 'Guard and default model are paired at the same 32,768-token context window, so the guard does not become a hidden request-size ceiling.', s: 'at:docs/guardrails.md' },
        { k: 'pos', t: 'A 0.6B-parameter guard model is a natural CPU workload: safety screening adds no accelerator cost.' }
      ],
      swap: 'Point `guardrail_service_url` at any OpenAI-compatible guard, or disable it and use your own moderation layer.',
      notes: [
        'Requests are blocked when the guard is unreachable, returns non-2xx, the prompt exceeds its context window, or the verdict cannot be parsed.',
        'Clients must read `error.message` to distinguish a block from a server fault, because the block is returned as HTTP 500.'
      ],
      src: ['at:docs/guardrails.md', 'inf:docs/configuration/guardrails.md']
    },

    /* ───────────── 2. Inference & routing ───────────── */
    {
      id: 'hybrid-router', name: 'Hybrid Router', block: 'routing', repo: 'inf', status: 'on',
      tagline: 'One virtual model that picks the smallest capable real model, and learns which is fastest.',
      what: 'Clients call the model name `hybrid-router`. A rules-based classifier scores the prompt and assigns a tier (SIMPLE, MEDIUM, COMPLEX, REASONING). Within the tier, a multi-armed bandit chooses among candidate models and learns from each response\'s time per token.',
      why: 'Sending everything to a large model is slow and costly; sending everything to a small one fails hard prompts. Agents produce a mix of trivial and difficult calls in one task, so routing per request is where the savings are.',
      biz: [
        'Lower average latency and cost with no client changes: callers keep one model name.',
        'The router adapts on its own as models are added or load shifts.',
        'Expensive capacity, cloud or GPU, is reserved for the prompts that need it.'
      ],
      config: {
        sw: 'hybrid_router_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['bandit', 'thompson', '`thompson`, `ucb` or `epsilon_greedy`.'],
          ['tier_candidates', 'default model for every tier', 'Map of tier to the real models allowed in it.'],
          ['tier_boundaries', '0.15 / 0.35 / 0.60', 'Score cut-offs between SIMPLE, MEDIUM, COMPLEX and REASONING.'],
          ['target_tpt', '1.0', 'Target time per token; midpoint of the reward curve.'],
          ['quality_weight', '0.0', 'Blend of quality score against efficiency. 0 is pure efficiency.'],
          ['hybrid_router_default_model', 'first auto-deployed model', 'Fallback model, and the candidate for any tier left unset. On a default Agent Toolkit install this is `qwen2-5-coder-14b`.']
        ],
        snippet: `# Example with two extra models deployed. Out of the box the router has
# one candidate, the default model qwen2-5-coder-14b, in every tier.
model_list:
  - model_name: hybrid-router            # what clients call
    litellm_params:
      model: auto_router/hybrid_router
      hybrid_router_default_model: qwen2-5-coder-14b
      hybrid_router_config:
        bandit: thompson
        tier_candidates:
          SIMPLE:    [llama-3-1-8b, qwen2-5-coder-14b]
          MEDIUM:    [qwen2-5-coder-14b, qwen3-coder-30b]
          COMPLEX:   [qwen3-coder-30b]
          REASONING: [qwen3-coder-30b]`
      },
      connect: [['Call it', 'POST /v1/chat/completions with "model": "hybrid-router"'], ['Watch it', 'kubectl logs -n litellm deploy/litellm -c litellm -f']],
      intel: [
        { k: 'fact', t: 'Mounted into the stock LiteLLM image from a ConfigMap and activated by a callback. No image rebuild.', s: 'at:docs/hybrid-router.md' },
        { k: 'fact', t: 'Classification uses rules only (token count, keyword hits, multi-step patterns), so routing adds no extra model call.', s: 'at:docs/hybrid-router.md' },
        { k: 'fact', t: 'The README positions routing as reasoning to GPU or cloud endpoints, and execution, encoding and coordination to CPU on Xeon.', s: 'at:README.md' },
        { k: 'pos', t: 'This is the mechanism behind the hybrid CPU and GPU story: tiers can map small models to Xeon and large models to GPU or cloud endpoints.' }
      ],
      swap: 'Set `hybrid_router_enabled: false` for a stock LiteLLM proxy, or use the vLLM Semantic Router for embedding-based routing instead.',
      notes: ['Only traffic addressed to the virtual model is intercepted. Requests naming a real model are untouched.', 'A tier with one candidate skips the bandit and routes directly.'],
      src: ['at:docs/hybrid-router.md', 'inf:docs/configuration/hybrid-router.md']
    },
    {
      id: 'vllm-sr', name: 'vLLM Semantic Router', block: 'routing', repo: 'inf', status: 'off',
      tagline: 'Opt-in routing by meaning: embeddings classify the prompt, rules pick the model.',
      what: 'An optional router reached as the model `vllm-sr/auto`. It extracts semantic signals from the prompt by embedding similarity, then evaluates prioritised decisions (for example a coding route and a reasoning route) to choose a backend across local and remote models.',
      why: 'Where the Hybrid Router judges difficulty, the Semantic Router judges topic. It suits estates with specialist models, such as a coder model and a general model.',
      biz: [
        'Specialist models get the work they are best at without clients knowing which model exists.',
        'Routing rules are declarative and visible in a dashboard.'
      ],
      config: {
        sw: 'vllm_sr_enabled: true', file: 'env/<name>/config.inference.yaml',
        rows: [
          ['vllm_sr_enabled', 'false', 'Opt-in. Requires the Envoy AI Gateway provider.'],
          ['vllm_sr_litellm_model_name', '"vllm-sr/auto"', 'Client-facing model name in LiteLLM.'],
          ['vllm_sr_route_models', 'discovered', 'Models the router may pick from.'],
          ['vllm_sr_dashboard_enabled', 'true', 'Dashboard on `vllm-sr.<base_domain_name>`.']
        ],
        snippet: `routing:
  signals:
    embeddings:
      - name: coding_tasks
        threshold: 0.72
        candidates: ["write code", "implement function", "debug this"]
  decisions:
    - name: coding-route
      priority: 10              # lower number wins
      rules: { operator: AND, conditions: [{ type: embedding, name: coding_tasks }] }
      modelRefs: [{ model: qwen2-5-coder-14b, use_reasoning: false }]`
      },
      connect: [['Call it', '"model": "vllm-sr/auto" through LiteLLM'], ['Dashboard', 'https://vllm-sr.<base_domain_name>/'], ['Credentials', 'Secret vllm-sr-dashboard in vllm-semantic-router-system']],
      intel: [
        { k: 'fact', t: 'Model backends are discovered from the cluster at deploy time, so newly served models become routable without hand-editing.', s: 'at:docs/vllm-semantic-router.md' },
        { k: 'pos', t: 'Embedding classification is a small CPU inference job, well suited to spare Xeon cores.' }
      ],
      swap: 'Leave it off and use the Hybrid Router, or call models by name.',
      notes: ['The dashboard needs its own DNS name and a certificate SAN.', 'Raise `fs.inotify.max_user_instances` on nodes, or the router loses config hot-reload.'],
      src: ['at:docs/vllm-semantic-router.md', 'inf:config.yaml']
    },
    {
      id: 'ai-gateway', name: 'Envoy AI Gateway & KServe', block: 'routing', repo: 'inf', status: 'on',
      tagline: 'The internal model router: picks the model from the request, then the best replica.',
      what: '`ai-gateway` is an internal-only gateway. It reads `"model"` from the JSON body, matches the route `model-manager` created for that model, and for LLMs asks the KServe endpoint picker (EPP) which replica to use based on queue depth, KV-cache use and load. KServe owns the model lifecycle through `LLMInferenceService` resources.',
      why: 'Model-aware load balancing matters more for LLMs than round robin: a replica with a warm KV cache or a short queue answers sooner. Keeping this internal means clients can never bypass the policy gateway.',
      biz: [
        'Better use of the same hardware, because requests land on the replica that can answer fastest.',
        'Models are added and removed without touching client configuration.'
      ],
      config: {
        sw: 'ai_gateway_provider: "envoy"', file: 'env/<name>/config.inference.yaml',
        rows: [
          ['ai_gateway_provider', '"envoy"', '`agentgateway` is the alternative provider.'],
          ['kserve_deploy_mode', '"Standard"', '`Standard` or `Knative`.'],
          ['--routing (per model)', 'epp for LLMs', '`epp`, `direct` (default for embedding and rerank) or `aigateway`.'],
          ['llm_services_namespace', '"llm-inference"', 'Where models and the `ai-gateway` Gateway live.']
        ],
        snippet: `# In-cluster base URL of a served model
http://ai-gateway.envoy-gateway-system.svc.cluster.local/llm-inference/<model>/v1

kubectl get llminferenceservices,inferenceservices -n llm-inference`
      },
      connect: [['Gateway', 'Gateway/ai-gateway in llm-inference (ClusterIP only)'], ['Service', 'ai-gateway.envoy-gateway-system.svc:80']],
      intel: [
        { k: 'fact', t: 'In LiteLLM mode `inference.<domain>` is not published, so nothing can reach a model without passing the key check and guardrail.', s: 'inf:docs/reference/request-flow.md' },
        { k: 'pos', t: 'Replica-aware scheduling compounds with NUMA pinning: each replica is predictable, and the picker chooses between predictable replicas.' }
      ],
      swap: 'On OpenShift neither AI gateway is installed; models are published through the OpenShift AI inference Gateway.',
      notes: [],
      src: ['inf:docs/reference/request-flow.md', 'inf:components.yaml', 'inf:config.yaml']
    },
    {
      id: 'runtimes', name: 'Model serving runtimes', block: 'routing', repo: 'inf', status: 'on',
      tagline: 'Intel Inference Microservices by default, with vLLM and OpenVINO Model Server alongside, on Xeon CPUs and on GPUs.',
      what: 'A runtime is the engine that serves a model. Five ship: Intel Inference Microservices (`iims`, the default), upstream vLLM on CPU, OpenVINO Model Server, vLLM for Intel Arc Pro B-Series GPUs (`vllm-xpu`) and vLLM for NVIDIA GPUs (`vllm-cuda`). The Agent Toolkit deploys `qwen2-5-coder-14b` on install so agents have a tool-calling model immediately.',
      why: 'Choosing an engine and tuning it per model is where CPU inference projects lose weeks. Shipping Intel-validated profiles per model and per tensor-parallel size turns that into a catalog lookup.',
      biz: [
        'Hybrid serving: the same catalog deploys models on Xeon CPUs and on GPU nodes, so capacity is mixed per model.',
        'Validated profiles replace per-model tuning work.',
        'A working agent stack stands up on Xeon alone; GPU-served and cloud models join the same gateway for reasoning-heavy tasks.'
      ],
      config: {
        sw: 'llm_services_autodeploy_models', file: 'env/<name>/config.agent-toolkit.yaml and env/<name>/models.yaml',
        rows: [
          ['llm_services_autodeploy_models', '["qwen2-5-coder-14b"]', 'Models deployed on install. `[]` installs without a chat model.'],
          ['runtime (per model)', 'iims', '`iims`, `vllm`, `openvino`, `vllm-xpu`, `vllm-cuda`; or `--server` at deploy.'],
          ['--tensor-parallel-size', 'per model', 'Splits a model across N NUMA nodes. Auto-selected as 1, 2 or 4 from detected topology.'],
          ['VLLM_CPU_KVCACHE_SPACE', 'per category', 'KV cache in GB per replica. More means longer context or more concurrency, at the cost of memory.'],
          ['--tool-call-parser', 'per family', '`llama3_json`, `hermes`, `qwen3_xml`, `gemma4`. Must match the model for agents to call tools.'],
          ['draft_model_id', 'optional', 'Draft model for speculative decoding, as a separate `-specdec` catalog entry.']
        ],
        snippet: `runtimes:
  iims:
    image: "docker.io/intel/inference-xeon-base:0.1.0"
    categories:
      llm:    { args: [--max-model-len, auto], defaults: { cpu: 8, memory: "32Gi", kv_cache_gb: 16 } }
      embed:  { defaults: { cpu: 6, memory: "8Gi", kv_cache_gb: 2 } }

# Inference Service Docker Image for the model, when one exists:
#   image: intel/inference-xeon-qwen-qwen3-4b:0.1.0`
      },
      connect: [['Models', 'namespace llm-inference'], ['Catalog', 'env/<name>/models.yaml'], ['Intel model images', 'swcatalog.intel.com/developers/inference-microservices']],
      intel: [
        { k: 'fact', t: 'Intel Inference Microservices is the default runtime: a launcher that selects an Intel-validated vLLM profile for the model, with a separate profile per tensor-parallel size (for example `vllm-xeon-bf16-tp2`).', s: 'inf:docs/configuration/runtimes.md' },
        { k: 'fact', t: 'The upstream vLLM CPU runtime is described with NUMA auto-bind, AMX kernels, prefix caching and chunked prefill.', s: 'inf:docs/configuration/runtimes.md' },
        { k: 'fact', t: 'OpenVINO Model Server serves INT4 and INT8 models in OpenVINO IR. Pre-converted `OpenVINO/*` repositories start in minutes on a fraction of the memory.', s: 'at:docker/README.md' },
        { k: 'fact', t: 'Models are served in bfloat16, and the documented footprints cover 8B to 35B models on CPU, for example about 214 GiB for Qwen2.5-Coder-14B at TP=4.', s: 'at:docs/xeon-model-configuration.md' },
        { k: 'pos', t: 'AMX accelerates the bf16 matrix maths these profiles use, which is why 4th Gen Xeon and later is the practical floor for this stack.' }
      ],
      swap: 'Pick another runtime per model, add cloud providers in LiteLLM, or bring any OpenAI-compatible server.',
      notes: [
        'Memory matters more than cores: plan 128 GiB for a TP=1 or TP=2 model pod and 256 GiB for TP=4 and above.',
        'The agent-toolkit release notes list Intel Arc (XPU) deployment as not in this release, although the inference layer carries a `vllm-xpu` runtime.',
        'Gated repositories such as Llama need a Hugging Face token.'
      ],
      src: ['inf:docs/configuration/runtimes.md', 'at:docs/xeon-model-configuration.md', 'inf:model_manager/models.yaml', 'at:docker/README.md']
    },
    {
      id: 'models', name: 'Supported models', block: 'routing', repo: 'inf', status: 'on',
      tagline: 'The model catalog: every model the stack can deploy by name, on Xeon CPUs and on GPUs.',
      what: 'The inference layer ships a catalog of ready-to-deploy models in `models.yaml`. Each entry fixes the Hugging Face model, its category (LLM, vision-language, embedding, reranker), the runtime that serves it and its sizing. The Agent Toolkit deploys `qwen2-5-coder-14b` and the `qwen3guard` guard model on install; every other entry is one `./model-manager deploy <name>` away.',
      why: 'An agent stack is only as useful as the models behind it. A validated list with sizing tells a customer up front which coder, reasoning, vision and embedding models run on the hardware they have, and which need GPU nodes.',
      biz: [
        'A known-good menu of models for chat, coding, reasoning, vision, speech, embeddings and reranking.',
        'Hybrid by catalog: the same list carries Xeon-served and GPU-served entries behind one gateway.',
        'Models outside the list can still be added from Hugging Face as a new catalog entry.'
      ],
      modelGroups: [
        { title: 'Intel® Xeon® · Intel Inference Microservices (`iims`, the default runtime)', rows: [
          ['qwen2-5-coder-14b', 'Qwen/Qwen2.5-Coder-14B-Instruct', 'LLM · coder', 'cpu auto · 96Gi', 'Deployed on install as the default agent model'],
          ['qwen3guard', 'Qwen/Qwen3Guard-Gen-0.6B', 'LLM · guard', '8 cpu · 24Gi', 'Deployed on install for the content-safety guardrail'],
          ['qwen2-5-coder-7b', 'Qwen/Qwen2.5-Coder-7B-Instruct', 'LLM · coder', 'cpu auto · 64Gi', ''],
          ['qwen3-coder-30b', 'Qwen/Qwen3-Coder-30B-A3B-Instruct', 'LLM · coder', 'cpu auto · 160Gi', ''],
          ['qwen3-coder-30b-specdec', 'Qwen/Qwen3-Coder-30B-A3B-Instruct', 'LLM · coder', 'cpu auto · 160Gi', 'Speculative decoding, draft Qwen3-0.6B'],
          ['qwen3-0-6b', 'Qwen/Qwen3-0.6B', 'LLM', '8 cpu · 24Gi', ''],
          ['qwen3-1-7b', 'Qwen/Qwen3-1.7B', 'LLM', 'cpu auto · 64Gi', ''],
          ['qwen3-4b', 'Qwen/Qwen3-4B-Instruct-2507', 'LLM', 'cpu auto · 64Gi', ''],
          ['qwen3-30b-a3b', 'Qwen/Qwen3-30B-A3B-Instruct-2507', 'LLM', 'cpu auto · 160Gi', ''],
          ['iim-qwen3-4b', 'Qwen/Qwen3-4B', 'LLM', 'cpu auto · 32Gi', 'Inference Service Docker Image'],
          ['iim-qwen3-8b', 'Qwen/Qwen3-8B', 'LLM', 'cpu auto · 48Gi', 'Inference Service Docker Image'],
          ['iim-qwen3-30b-a3b', 'Qwen/Qwen3-30B-A3B', 'LLM', 'cpu auto · 96Gi', 'Inference Service Docker Image'],
          ['llama-3-1-8b', 'meta-llama/Llama-3.1-8B-Instruct', 'LLM', 'cpu auto · 40Gi', 'Inference Service Docker Image'],
          ['llama-3-1-8b-specdec', 'meta-llama/Llama-3.1-8B-Instruct', 'LLM', 'cpu auto · 64Gi', 'Speculative decoding, draft Llama-3.2-1B'],
          ['llama-3-2-3b', 'meta-llama/Llama-3.2-3B-Instruct', 'LLM', 'cpu auto · 32Gi', 'Inference Service Docker Image'],
          ['llama3-8b-awq', 'casperhansen/llama-3-8b-instruct-awq', 'LLM', '16 cpu · 32Gi', 'AWQ-quantised'],
          ['deepseek-r1-qwen-32b', 'deepseek-ai/DeepSeek-R1-Distill-Qwen-32B', 'LLM · reasoning', 'cpu auto · 128Gi', ''],
          ['iim-phi-4-reasoning', 'microsoft/Phi-4-reasoning', 'LLM · reasoning', 'cpu auto · 56Gi', 'Inference Service Docker Image'],
          ['gemma-4-26b', 'google/gemma-4-26B-A4B-it', 'LLM', 'cpu auto · 128Gi', ''],
          ['nemotron-nano-4b', 'nvidia/Llama-3.1-Nemotron-Nano-4B-v1.1', 'LLM', 'cpu auto · 48Gi', ''],
          ['iim-granite-3-2-2b', 'ibm-granite/granite-3.2-2b-instruct', 'LLM', 'cpu auto · 32Gi', 'Inference Service Docker Image'],
          ['iim-mistral-7b-v0-2', 'mistralai/Mistral-7B-Instruct-v0.2', 'LLM', 'cpu auto · 40Gi', 'Inference Service Docker Image'],
          ['iim-gemma-4-e4b', 'google/gemma-4-E4B-it', 'Vision-language', 'cpu auto · 56Gi', 'Inference Service Docker Image'],
          ['iim-qwen3-vl-30b-a3b', 'Qwen/Qwen3-VL-30B-A3B-Instruct', 'Vision-language', 'cpu auto · 96Gi', 'Inference Service Docker Image'],
          ['bge-base-en', 'BAAI/bge-base-en-v1.5', 'Embedding', 'category default', 'Used for retrieval with pgvector'],
          ['bge-reranker', 'BAAI/bge-reranker-base', 'Reranker', 'category default', '']
        ] },
        { title: 'Intel® Xeon® · upstream vLLM on CPU (`vllm`)', rows: [
          ['qwen3-6-35b-a3b', 'Qwen/Qwen3.6-35B-A3B', 'LLM', 'cpu auto · 128Gi', 'Pinned to vLLM 0.28.0'],
          ['qwen2-5-coder-14b-specdec', 'Qwen/Qwen2.5-Coder-14B-Instruct', 'LLM · coder', 'cpu auto · 96Gi', 'Speculative decoding, draft Qwen2.5-Coder-0.5B'],
          ['whisper-small', 'openai/whisper-small', 'Speech-to-text', 'cpu auto · 24Gi', 'Serves `/v1/audio/transcriptions`']
        ] },
        { title: 'Intel® Xeon® · OpenVINO Model Server (`openvino`)', rows: [
          ['qwen3-5-2b-ovms', 'OpenVINO/Qwen3.5-2B-int4-ov', 'LLM', '8 cpu · 16Gi', 'INT4, pre-converted OpenVINO IR']
        ] },
        { title: 'NVIDIA GPU · vLLM (`vllm-cuda`)', rows: [
          ['qwen3-0-6b-cuda', 'Qwen/Qwen3-0.6B', 'LLM', '1 GPU', 'Not auto-deployed'],
          ['llama-3-1-70b-instruct-cuda', 'meta-llama/Llama-3.1-70B-Instruct', 'LLM', '8 GPUs · 128Gi', 'Not auto-deployed'],
          ['nemotron-3-5-lightning-30b-a3b-cuda', 'nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16', 'LLM · reasoning', '1 GPU', 'Not auto-deployed'],
          ['nemotron-3-super-120b-a12b-cuda', 'nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8', 'LLM · reasoning', '4 GPUs · 128Gi', 'Not auto-deployed'],
          ['nemotron-3-ultra-550b-a55b-cuda', 'nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-NVFP4', 'LLM · reasoning', '8 GPUs · 384Gi', 'Not auto-deployed']
        ] },
        { title: 'Intel® Arc™ Pro B-Series GPU · vLLM (`vllm-xpu`)', rows: [
          ['vllm-xpu-llama-3-1-8b', 'meta-llama/Llama-3.1-8B-Instruct', 'LLM', '1 GPU · 32Gi', 'Agent Toolkit lists Arc deployment as not in this release'],
          ['vllm-xpu-gpt-oss-20b', 'openai/gpt-oss-20b', 'LLM', '1 GPU · 32Gi', 'Agent Toolkit lists Arc deployment as not in this release']
        ] }
      ],
      config: {
        sw: './model-manager deploy <name>', file: 'env/<name>/models.yaml',
        rows: [
          ['name', 'per entry', 'The catalog name used to deploy the model and to call it through the gateway.'],
          ['model_id', 'per entry', 'The Hugging Face repository the weights are pulled from.'],
          ['category', 'llm', '`llm`, `vlm`, `embed` or `rerank`. Sets default sizing and arguments.'],
          ['runtime', 'iims', '`iims`, `vllm`, `openvino`, `vllm-cuda` or `vllm-xpu`.'],
          ['llm_services_autodeploy_models', '["qwen2-5-coder-14b"]', 'Which catalog models the Agent Toolkit deploys on install.']
        ],
        snippet: `./model-manager list                       # the catalog, with what is deployed
./model-manager deploy qwen3-coder-30b --wait
./model-manager deploy llama-3-1-70b-instruct-cuda --gpus 8

# A new catalog entry:
- name: my-model
  model_id: <org>/<model-on-hugging-face>
  category: llm
  cpu: auto
  memory: 64Gi`
      },
      connect: [['Catalog', 'env/<name>/models.yaml'], ['Deployed models', 'namespace llm-inference'], ['Call a model', 'POST /v1/chat/completions with "model": "<catalog name>"']],
      intel: [
        { k: 'fact', t: 'The catalog default runtime is `iims` with `require_amx: true`; entries with their own Intel image (`intel/inference-xeon-*`) carry a per-model validated profile.', s: 'inf:model_manager/models.yaml' },
        { k: 'fact', t: 'Documented Xeon footprints range from about 69 GiB for Llama-3.1-8B at TP=1 to about 332 GiB for Qwen3-Coder-30B with speculative decoding at TP=4.', s: 'at:docs/xeon-model-configuration.md' },
        { k: 'fact', t: 'GPU entries select the `vllm-cuda` or `vllm-xpu` runtime and a GPU count, and are not deployed automatically.', s: 'inf:docs/getting-started/deploy-models.md' },
        { k: 'pos', t: 'The list shows the hybrid position in one table: coder and mid-size models on Xeon, the largest reasoning models on GPU, all called through the same gateway.' }
      ],
      swap: 'Add any Hugging Face model as a new catalog entry, or register cloud models (OpenAI, Anthropic Claude, Google Gemini, SambaNova) in LiteLLM beside the local ones.',
      notes: [
        'This list is a snapshot of `models.yaml` in the inference repository; confirm against the repository before quoting, because entries change between releases.',
        'Memory shown is the catalog request for the pod. Plan node memory from the footprint table in the Xeon model configuration guide.',
        'Gated repositories such as Llama need a Hugging Face token.'
      ],
      src: ['inf:model_manager/models.yaml', 'inf:docs/configuration/catalog.md', 'at:docs/xeon-model-configuration.md', 'inf:docs/getting-started/deploy-models.md']
    },
    {
      id: 'vllm', name: 'vLLM', block: 'routing', repo: 'inf', status: 'on',
      tagline: 'The serving engine under most of the catalog, on Xeon CPUs, NVIDIA GPUs and Intel Arc GPUs.',
      what: 'vLLM is the open-source inference server that turns a model into an OpenAI-compatible endpoint. The stack uses it three ways: Intel Inference Microservices launches an Intel-validated vLLM profile on Xeon (the default), the `vllm` runtime runs the upstream CPU image directly, and `vllm-cuda` and `vllm-xpu` run it on NVIDIA and Intel Arc Pro B-Series GPUs.',
      why: 'One engine across CPU and GPU means one API, one set of tool-call parsers and one operational model, whichever hardware a model lands on. That is what makes hybrid serving practical.',
      biz: [
        'The same OpenAI-compatible behaviour on Xeon and on GPU, so moving a model between them needs no client change.',
        'An upstream, widely adopted engine with no proprietary runtime to license.',
        'Tool calling, speculative decoding and tensor parallelism are available per model.'
      ],
      config: {
        sw: 'runtime: vllm | vllm-cuda | vllm-xpu (per model), or the default iims', file: 'env/<name>/models.yaml',
        rows: [
          ['runtimes.vllm.default_version', '0.28.0', 'Upstream CPU image `vllm/vllm-openai-cpu`; 0.19.1, 0.24.0 and 0.33.0 are also listed.'],
          ['runtimes.vllm-cuda', 'vllm/vllm-openai:v0.28.0', 'NVIDIA GPU image; a model sets `gpus` per pod.'],
          ['runtimes.vllm-xpu', 'vllm/vllm-openai-xpu:v0.33.0', 'Intel XPU build for Arc Pro B-Series GPUs, non-root.'],
          ['--tensor-parallel-size', 'per model', 'Splits a model across NUMA nodes on CPU, or across GPUs on a GPU runtime.'],
          ['--tool-call-parser', 'per family', 'Must match the model family for agents to call tools.']
        ],
        snippet: `- name: qwen3-6-35b-a3b            # upstream vLLM on Xeon
  model_id: Qwen/Qwen3.6-35B-A3B
  runtime: vllm
  server_version: 0.28.0

- name: llama-3-1-70b-instruct-cuda # vLLM on NVIDIA GPUs
  model_id: meta-llama/Llama-3.1-70B-Instruct
  runtime: vllm-cuda
  gpus: 8`
      },
      connect: [['Models', 'namespace llm-inference'], ['Catalog', 'env/<name>/models.yaml'], ['API', 'OpenAI-compatible /v1 behind the gateway']],
      intel: [
        { k: 'fact', t: 'Intel Inference Microservices, the default runtime, is a launcher that selects an Intel-validated vLLM profile for the model and tensor-parallel size.', s: 'inf:docs/configuration/runtimes.md' },
        { k: 'fact', t: 'The upstream vLLM CPU runtime is described with NUMA auto-bind, AMX kernels, prefix caching and chunked prefill.', s: 'inf:docs/configuration/runtimes.md' },
        { k: 'fact', t: 'The Agent Toolkit README names vLLM and SGLang as the engines of the default inference provider and as the route for local models behind the gateway.', s: 'at:README.md' },
        { k: 'pos', t: 'Intel contributes the Xeon tuning on top of an engine customers already know, which lowers the adoption barrier compared with a bespoke runtime.' }
      ],
      swap: 'Choose `iims`, `vllm`, `openvino`, `vllm-cuda` or `vllm-xpu` per model, or point the gateway at any other OpenAI-compatible server such as SGLang.',
      notes: [
        'The 0.33.0 CPU image is opt-in and is not validated with the category arguments.',
        'The agent-toolkit release notes list Intel Arc (XPU) deployment as not in this release, although the inference layer carries the `vllm-xpu` runtime.'
      ],
      src: ['inf:docs/configuration/runtimes.md', 'inf:model_manager/models.yaml', 'at:README.md']
    },
    {
      id: 'sglang', name: 'SGLang', block: 'routing', repo: 'at', status: 'byo',
      tagline: 'A second open-source serving engine the gateway can front, named beside vLLM in the Agent Toolkit.',
      what: 'SGLang is an open-source LLM serving engine with an OpenAI-compatible API. The Agent Toolkit README names it with vLLM as an engine of the default inference provider, and lists "local models via vLLM / SGLang" among the supported model APIs behind the LiteLLM gateway. An SGLang server is registered in LiteLLM like any other OpenAI-compatible backend, after which agents, the Hybrid Router, the guardrail and tracing treat it like every other model.',
      why: 'Customers who already serve models with SGLang, typically on GPUs, do not have to migrate them to adopt the toolkit. The gateway makes the engine a detail behind one endpoint.',
      biz: [
        'Existing SGLang deployments plug into the same gateway, keys, budgets and traces.',
        'Engine choice stays open: vLLM and SGLang models can sit in the same Hybrid Router tier.'
      ],
      config: {
        sw: 'Register the SGLang endpoint as a model in LiteLLM', file: 'LiteLLM model list (UI or POST /model/new)',
        rows: [
          ['model_name', 'your choice', 'The name agents call, and the name used in Hybrid Router tiers.'],
          ['litellm_params.model', 'openai/<served model>', 'Treats the SGLang server as an OpenAI-compatible backend.'],
          ['litellm_params.api_base', 'http://<sglang-host>:<port>/v1', 'Address of the SGLang server.']
        ],
        snippet: `# Illustrative LiteLLM entry for an SGLang server (not taken from the repositories)
model_list:
  - model_name: my-sglang-model
    litellm_params:
      model: openai/<served-model-name>
      api_base: http://<sglang-host>:<port>/v1
      api_key: <key-or-placeholder>`
      },
      connect: [['Register', 'LiteLLM UI or POST /model/new'], ['Call it', 'POST /v1/chat/completions with "model": "<model_name>"']],
      intel: [
        { k: 'fact', t: 'The README gives the default inference provider as "Intel Native Inferencing Service (vLLM, SGLang)".', s: 'at:README.md' },
        { k: 'fact', t: 'The README lists supported model APIs as OpenAI, Anthropic Claude, Google Gemini, SambaNova and local models via vLLM or SGLang.', s: 'at:README.md' },
        { k: 'fact', t: 'The Intel GPU device plugin role describes its extended resource as the one the GPU model runtimes (SGLang, vLLM XPU) request.', s: 'tm:roles/intel_gpu_plugin/defaults/main.yaml' },
        { k: 'pos', t: 'Naming SGLang next to vLLM signals that the toolkit is engine-neutral: Intel optimises the platform and leaves the serving engine to the customer.' }
      ],
      swap: 'Use vLLM through the model catalog instead, or any other OpenAI-compatible server.',
      notes: [
        'In the repository snapshot read for this site, the model catalog defines no SGLang runtime: `./model-manager` deploys with `iims`, `vllm`, `openvino`, `vllm-cuda` or `vllm-xpu`. SGLang is therefore shown as bring your own.',
        'The LiteLLM entry above is an illustration of the standard OpenAI-compatible registration; it is not copied from the repositories.'
      ],
      src: ['at:README.md', 'tm:roles/intel_gpu_plugin/defaults/main.yaml']
    },
    {
      id: 'model-manager', name: 'model-manager & the model catalog', block: 'routing', repo: 'inf', status: 'on',
      tagline: 'From a Hugging Face ID to a live, pinned, routed endpoint with one command.',
      what: '`./model-manager deploy <name>` downloads weights to shared storage, sizes CPU and memory, chooses the NUMA placement, renders the KServe resource and creates the gateway route. The catalog `env/<name>/models.yaml` holds each model\'s runtime, arguments and sizing.',
      why: 'Serving a model on Kubernetes normally means hand-written manifests, manual core pinning and gateway wiring for every model. Making it a catalog entry lets a platform team offer models as a service.',
      biz: [
        'Adding a model is an operations task measured in minutes, not an engineering project.',
        'Sizing mistakes are caught by a pre-flight check before anything is scheduled.'
      ],
      config: {
        sw: './model-manager deploy <name>', file: 'env/<name>/models.yaml',
        rows: [
          ['cpu', 'number or auto', '`auto` takes the free physical cores of one NUMA node per TP rank.'],
          ['memory', 'category default or auto', '`auto` sizes from the model\'s weights and KV cache.'],
          ['require_amx', 'true', 'Schedules CPU model pods only on nodes with the AMX label.'],
          ['autoscaling', 'optional', '`{min_replicas, max_replicas, scale_target}` with KEDA.'],
          ['chat_template_file', 'per model', 'Jinja template when the model\'s own does not produce the tool-call format.']
        ],
        snippet: `./model-manager deploy qwen3-coder-30b --wait
./model-manager deploy llama-3-1-8b --tp 1 --cpu 32
./model-manager list
./model-manager undeploy qwen3-coder-30b`
      },
      connect: [['CLI', './model-manager from the Toolkit Manager checkout'], ['Catalog', 'env/<name>/models.yaml']],
      intel: [
        { k: 'fact', t: 'The catalog default `require_amx: true` becomes a required node-affinity rule on the NFD label `cpu-cpuid.AMXBF16`, keeping model pods off nodes without Intel AMX.', s: 'inf:docs/reference/cpu-pinning.md' },
        { k: 'fact', t: '`cpu: auto` sizes a model to one NUMA node per tensor-parallel rank, on the smallest schedulable node.', s: 'at:docs/xeon-model-configuration.md' },
        { k: 'fact', t: 'The catalog includes Intel-specific entries (`iim-*`), speculative-decoding variants and OpenVINO INT4 models.', s: 'inf:model_manager/models.yaml' },
        { k: 'pos', t: 'This encodes Xeon tuning know-how (NUMA, AMX, TP) as defaults, so customers do not need a performance engineer to get good tokens per second.' }
      ],
      swap: 'Any model on Hugging Face can be added as a catalog entry; unmatched models fall back to a generic, untuned profile.',
      notes: ['Keep `cpu` a multiple of the tensor-parallel size and within one socket.', 'On a single-NUMA node, `cpu: auto` on the default model leaves no cores for a second model; set an explicit `cpu`.'],
      src: ['at:docs/xeon-model-configuration.md', 'inf:docs/reference/cpu-pinning.md', 'inf:model_manager/models.yaml']
    },
    {
      id: 'nri', name: 'NRI CPU balloons & feature discovery', block: 'routing', repo: 'tm', status: 'on',
      tagline: 'Pins each model to its own physical cores on one NUMA node.',
      what: 'The NRI balloons policy declares named CPU pools per node, one per tensor-parallel size, plus an elastic `reserved` pool for everything else. When a model container starts it is pinned to a balloon\'s cpuset. Node Feature Discovery labels nodes with CPU capabilities such as AMX.',
      why: 'CPU inference is memory-bound. Threads that drift across NUMA domains pay for every remote memory access, which shows up directly as fewer tokens per second. Pinning removes that variance.',
      biz: [
        'Predictable latency for agents, because platform services cannot steal model cores.',
        'More throughput from servers already owned, with no new hardware.'
      ],
      config: {
        sw: 'kubernetes_cpu_policy: "nri-balloons"', file: 'env/<name>/global_config.yaml',
        rows: [
          ['kubernetes_cpu_policy', '"nri-balloons"', 'Also `kubelet-static` or `best-effort`. Must match how the cluster was installed.'],
          ['kubernetes_accelerator', '"cpu"', 'Applies the kubelet CPU and NUMA tuning for Xeon.'],
          ['nri_deployment_profile', '"siblings"', 'Reserved-CPU sizing: `siblings`, `minimal` (8), `standard` (12), `observability` (16), `full` (20).'],
          ['nri_reserved_cpu_list', '""', 'Explicit cpuset for system pods; only on homogeneous clusters.'],
          ['nfd_enabled', 'true', 'Node Feature Discovery. Labels every node with its CPU features, such as `cpu-cpuid.AMXBF16`, which model scheduling relies on.']
        ],
        snippet: `kubectl -n kube-system get ds nri-resource-policy-balloons
kubectl -n kube-system get balloonspolicy
kubectl get nodes -L feature.node.kubernetes.io/cpu-cpuid.AMXBF16`
      },
      connect: [['Policy', 'BalloonsPolicy per node in kube-system'], ['Balloon types', 'model-balloon-tp1, -tp2, -tp4, -tp8, reserved']],
      intel: [
        { k: 'fact', t: 'With the default `siblings` profile the second hyperthread of every physical core goes to the reserved pool, so model balloons get physical cores only.', s: 'tm:docs/configuration/nri-cpu-balloons.md' },
        { k: 'fact', t: 'Verified live in the docs: a TP=1 pod requesting 8 CPUs was pinned to cpuset 0-7 while siblings 172-179 stayed reserved.', s: 'tm:docs/configuration/nri-cpu-balloons.md' },
        { k: 'fact', t: 'The infrastructure core lists NUMA tuning, firmware, drivers and AMX enabled as the Xeon configuration.', s: 'at:README.md' },
        { k: 'pos', t: 'This is the clearest Intel differentiator in the stack: it is specific to multi-socket Xeon topology and is what makes CPU inference consistent enough for production.' }
      ],
      swap: '`kubelet-static` uses the kubelet CPU manager instead; `best-effort` disables pinning.',
      notes: ['The preflight warns when the CPU governor is not `performance` or THP is `always`.'],
      src: ['tm:docs/configuration/nri-cpu-balloons.md', 'inf:docs/reference/cpu-pinning.md', 'at:docs/validate-stack.md']
    },

    /* ───────────── 3. Actions & tools ───────────── */
    {
      id: 'mcp', name: 'MCP & tool integration', block: 'tools', repo: 'at', status: 'byo',
      tagline: 'The governed path from agents to APIs, data and services.',
      what: 'The architecture names Model Context Protocol servers and ETL or ingestion services as the tools block. In the repositories as read, no MCP server is deployed by an installer role: you run your own MCP servers as workloads in the cluster and they use the stack\'s gateway, memory and sandbox. MCP hosts such as IDE assistants connect by setting the gateway as their OpenAI-compatible endpoint.',
      why: 'MCP is the emerging standard for exposing tools to agents, so teams can register domain tools without changing the core stack. Running tool servers inside the cluster puts them under the same mesh, network policy and identity as everything else.',
      biz: [
        'Domain teams add tools without waiting on the platform team.',
        'Tool calls inherit the platform\'s network policy, mTLS and audit trail.'
      ],
      config: {
        sw: 'bring your own', file: 'your agent namespace',
        rows: [
          ['Namespace label', 'istio.io/dataplane-mode=ambient', 'Puts your tool servers in the mesh so they can reach shared backends.'],
          ['litellm_allowed_namespaces', 'add yours', 'Admits your namespace at LiteLLM.'],
          ['Endpoint for MCP hosts', 'https://litellm.<domain>/v1', 'With a LiteLLM virtual key.']
        ],
        snippet: `# Any MCP host with a custom OpenAI-compatible endpoint
Base URL: https://litellm.<base_domain_name>/v1
API Key:  <LiteLLM virtual key>`
      },
      connect: [['Model endpoint', 'https://litellm.<base_domain_name>/v1'], ['Shared backends', 'Redis, pgvector, sandbox router, Ray (see each component)']],
      intel: [
        { k: 'fact', t: 'The README lists the default provider for this block as "Intel MCP (Model Context Protocol) · ETL / Ingestion Services".', s: 'at:README.md' },
        { k: 'fact', t: 'The integration guide documents MCP hosts connecting through the gateway endpoint.', s: 'tm:docs/reference/integration.md' },
        { k: 'pos', t: 'Tool servers are I/O-bound CPU services. They scale with core count, which is the Xeon control-plane argument in its simplest form.' }
      ],
      swap: 'Any MCP server, function-calling tool or framework-native tool works, since the contract is the OpenAI-compatible API.',
      notes: ['Treat MCP server templates as a roadmap or bring-your-own item until a role ships. Verify against the current repository before promising it.'],
      src: ['at:README.md', 'tm:docs/reference/integration.md']
    },
    {
      id: 'kuberay', name: 'KubeRay', block: 'tools', repo: 'at', status: 'off',
      tagline: 'Optional distributed compute for parallel tool calls and batch work.',
      what: 'KubeRay deploys the Ray operator and a `RayCluster`: a head pod that schedules and autoscaled worker pods that execute. Agents connect with the Ray client and fan tasks out across cores.',
      why: 'An agent that calls ten tools in sequence is slow. Ray lets Python agents run those calls in parallel and keep stateful actors, without the team building a job system.',
      biz: [
        'Shorter end-to-end task time for research, ingestion and evaluation agents.',
        'Workers scale between a floor and a ceiling, so idle capacity is released.'
      ],
      config: {
        sw: 'kuberay_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['kuberay_enabled', 'false', 'Opt-in.'],
          ['kuberay_namespace', '"ray-system"', 'All Ray resources.'],
          ['kuberay_operator_version', '"1.3.0"', 'Operator pin.'],
          ['kuberay_ray_image', 'rayproject/ray:2.40.0-py312', 'Must match the `ray[default]` version clients use.'],
          ['kuberay_worker_replicas / min / max', '2 / 1 / 4', 'Initial count and autoscaler bounds.'],
          ['kuberay_worker_cpu_limit / memory_limit', '2 / 4Gi', 'Medium profile. Heavy: 8 CPU, 16Gi.']
        ],
        snippet: `import ray
ray.init("ray://ray-cluster-head-svc.ray-system.svc.cluster.local:10001")
print(ray.cluster_resources())`
      },
      connect: [['Ray client', 'ray://ray-cluster-head-svc.ray-system.svc.cluster.local:10001'], ['Dashboard', 'http://ray-cluster-head-svc.ray-system.svc.cluster.local:8265']],
      intel: [
        { k: 'fact', t: 'The README names KubeRay as the multi-node option "for Parallel Tool Calling".', s: 'at:README.md' },
        { k: 'fact', t: 'The head pod runs with `num-cpus=0`, so all user tasks land on workers.', s: 'at:docs/kuberay.md' },
        { k: 'pos', t: 'Parallel tool execution is core-count-bound. High-core-count Xeon nodes turn directly into more concurrent agent actions.' }
      ],
      swap: 'Use your framework\'s own concurrency, or any job system you already operate.',
      notes: [],
      src: ['at:docs/kuberay.md', 'at:docs/backend-connection-reference.md', 'at:config.yaml']
    },

    /* ───────────── 4. Sandbox ───────────── */
    {
      id: 'agent-sandbox', name: 'Agent Sandbox', block: 'sandbox', repo: 'at', status: 'on',
      tagline: 'Disposable Kubernetes pods where agents run the code they write.',
      what: 'Based on `kubernetes-sigs/agent-sandbox`. An agent calls the sandbox router; the controller hands it a pod from a warm pool, built from a `SandboxTemplate`. The pod has its own filesystem, network namespace and process tree and exposes `POST /execute`. A default pool of five Python sandboxes is ready after install.',
      why: 'Coding and data agents must execute generated code, and that code cannot be trusted. A Kubernetes-native sandbox reuses the cluster\'s scheduling, quotas and network policy, and warm pools remove the cold-start delay.',
      biz: [
        'Agents can act, not only answer, without putting production systems at risk.',
        'Blast radius is one disposable pod with capped CPU and memory.',
        'Client applications need no Kubernetes permissions of their own.'
      ],
      config: {
        sw: 'agent_sandbox_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['agent_sandbox_enabled', 'true', 'On by default.'],
          ['agent_sandbox_version', '"v1.0.10"', 'Controller, router and runtime image tag. The SDK must match.'],
          ['agent_sandbox_namespace', '"agent-sandbox-system"', 'Fixed: upstream manifests and templates use it.'],
          ['agent_sandbox_python_warm_pool_size', '5', 'Pool `python-pool`.'],
          ['Template resources', '250m / 256Mi to 1 CPU / 1Gi', 'Per sandbox, non-root, all capabilities dropped.']
        ],
        snippet: `# pip install k8s-agent-sandbox==1.0.10
sandbox = client.create_sandbox(warmpool="python-pool",
                                namespace="agent-sandbox-system")
sandbox.connector.session.headers["Authorization"] = f"Bearer {token}"
try:
    print(sandbox.commands.run("python3 --version").stdout)
finally:
    sandbox.terminate()`
      },
      connect: [['Router', 'sandbox-router-svc.agent-sandbox-system.svc.cluster.local:8080'], ['Auth', 'Any Kubernetes ServiceAccount token (401 otherwise)'], ['Runtime API', 'POST /execute on :8888 returns stdout, stderr, exit_code']],
      intel: [
        { k: 'fact', t: 'Sandbox code reaches public addresses only. Private ranges, the node, the Kubernetes API and cluster services are blocked.', s: 'at:docs/agent-sandbox.md' },
        { k: 'fact', t: 'All images come from published registries; there are no local builds.', s: 'at:docs/agent-sandbox.md' },
        { k: 'pos', t: 'Sandboxes are short-lived, bursty CPU workloads. Density of sandboxes per node is a core-count and memory question, which favours Xeon.' }
      ],
      swap: 'Add your own `SandboxTemplate` and warm pool for Node.js, R or Java; any image exposing the same `/execute` API works.',
      notes: ['Sandboxes resolve through public DNS and get no proxy settings, so on a network that requires a proxy they have no outbound access.', 'Keep custom templates outside the ambient mesh (`istio.io/dataplane-mode: none`) or their NetworkPolicy is not enforced.'],
      src: ['at:docs/agent-sandbox.md', 'at:roles/agent_sandbox/defaults/main.yaml', 'at:charts/agent-sandbox/default-templates.yaml']
    },
    {
      id: 'kata', name: 'Kata Containers microVMs', block: 'sandbox', repo: 'tm', status: 'off',
      tagline: 'Opt-in hardware-virtualised isolation: each sandbox gets its own guest kernel.',
      what: 'By default a sandbox shares the host kernel. With Kata enabled, a sandbox pod boots inside a lightweight virtual machine on Firecracker (`kata-fc`) or QEMU (`kata-qemu`). The only difference for the developer is the warm pool name, `kata-pool`.',
      why: 'For untrusted code, namespaces and cgroups may not be enough: a kernel exploit escapes a container. A microVM puts a hypervisor boundary between agent code and the host.',
      biz: [
        'Meets stricter isolation requirements in regulated or multi-tenant environments.',
        'No change to agent code, so teams can raise isolation without a rewrite.'
      ],
      config: {
        sw: 'kata_containers_enabled: true', file: 'env/<name>/global_config.yaml',
        rows: [
          ['kata_containers_enabled', 'false', 'Add-on to Agent Sandbox.'],
          ['kata_runtime', '"kata-fc"', '`kata-fc`, `kata-qemu` or `both`.'],
          ['kata_version', '"3.32.0"', 'kata-deploy Helm chart version.'],
          ['kata_warm_pool_size', '1', 'Pool `kata-pool`, template `kata-sandbox-template`.']
        ],
        snippet: `sandbox = client.create_sandbox(warmpool="kata-pool",
                                namespace="agent-sandbox-system")
# A microVM has its own kernel, so this differs from the host
print(sandbox.commands.run("uname -r").stdout)`
      },
      connect: [['RuntimeClasses', 'kata-fc, kata-qemu'], ['Eligible nodes', 'label ei-kata-eligible=true']],
      intel: [
        { k: 'fact', t: 'Requires `/dev/kvm`: Intel VT-x on bare metal or nested virtualisation. The playbook loads `kvm_intel` when the CPU exposes the `vmx` flag.', s: 'at:docs/agent-sandbox.md' },
        { k: 'fact', t: 'Firecracker has a minimal device model and boots in about 125 ms; the installer provisions the devmapper snapshotter it needs.', s: 'at:docs/agent-sandbox.md' },
        { k: 'pos', t: 'Hardware virtualisation on every Xeon core means strong sandbox isolation needs no extra hardware or licence.' }
      ],
      swap: 'Stay on the default `runc` sandboxes, or use `kata-qemu` where device passthrough is needed.',
      notes: ['If no node exposes `/dev/kvm` the Kata step stops with the fix in its message.'],
      src: ['at:docs/agent-sandbox.md', 'tm:configs/defaults/global_config.yaml']
    },
    {
      id: 'openshell', name: 'NVIDIA OpenShell', block: 'sandbox', repo: 'at', status: 'off',
      tagline: 'Optional policy layer: default-deny egress and credentials that never enter the sandbox.',
      what: 'OpenShell adds a gateway that creates sandboxes and a supervisor process inside each one. The supervisor enforces egress default-deny with per-host and HTTP method or path rules, filesystem limits via Landlock and seccomp, and credential isolation. The toolkit registers LiteLLM as an OpenShell provider with its own budgeted virtual key.',
      why: 'A sandbox that can reach any host or read a real API key is still a risk. Policy at the sandbox boundary answers the two questions security teams ask first: where can it connect, and what secrets can it see.',
      biz: [
        'A leaked or prompt-injected agent cannot exfiltrate a credential it never held.',
        'Model spend from sandboxes is capped by a dedicated key and budget.',
        'Outbound access is an explicit allow-list per sandbox, which is auditable.'
      ],
      config: {
        sw: 'openshell_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['openshell_enabled', 'false', 'Requires `agent_sandbox_enabled: true`.'],
          ['openshell_chart_version / image_tag', '"0.1.6"', 'Upstream chart and images.'],
          ['openshell_genai_key_max_budget', '50', 'LiteLLM budget for the sandbox key.'],
          ['openshell_genai_key_models', '[]', 'Models the key may use. Empty allows all.'],
          ['openshell_oidc_issuer', '""', 'Empty is single-admin mode through `kubectl port-forward`.'],
          ['openshell_sandbox_network_policy', 'true', 'Applies the pod-level policy `eat-openshell-sandbox-pods`.']
        ],
        snippet: `kubectl port-forward -n openshell-system svc/openshell 8080:8080 &
openshell sandbox create --provider genai-gateway --policy ./policy.yaml`
      },
      connect: [['Gateway', 'openshell.openshell-system.svc.cluster.local:8080 (gRPC, mTLS)'], ['Sandboxes', 'namespace openshell-sandboxes'], ['Provider', 'genai-gateway (profile eat-genai-gateway)']],
      intel: [
        { k: 'fact', t: 'The LiteLLM virtual key is minted inside the LiteLLM pod; the master key never leaves it and the sandbox sees only a placeholder.', s: 'at:docs/openshell.md' },
        { k: 'fact', t: 'Sandbox egress is chained through the corporate proxy from `global_config.yaml`.', s: 'at:docs/openshell.md' },
        { k: 'pos', t: 'An NVIDIA open-source component running on Xeon shows the stack is genuinely vendor-neutral, which strengthens the no-lock-in message.' }
      ],
      swap: 'Use plain Agent Sandbox, optionally with Kata, when network policy alone is sufficient.',
      notes: ['The CNI must enforce NetworkPolicy, for example Calico.', 'OIDC login for OpenShell is not yet validated with the toolkit; single-admin mode is the supported path.', 'The client certificate grants gateway admin, so restrict `pods/exec` in the sandbox namespace.'],
      src: ['at:docs/openshell.md', 'at:docs/backend-connection-reference.md']
    },

    /* ───────────── 5. Memory ───────────── */
    {
      id: 'redis', name: 'Redis Stack', block: 'memory', repo: 'at', status: 'on',
      tagline: 'Short-term memory: session state, working context and caching.',
      what: 'One persistent Redis Stack instance with RediSearch, in its own `redis` namespace, shared by all agents. It holds conversation state, checkpoints and fast lookups, and supports vector and full-text search over recent context.',
      why: 'Agents are stateful and chatty. Multi-step workflows need sub-millisecond reads of working state, and most agent frameworks already ship a Redis checkpointer or memory adapter.',
      biz: [
        'Agents keep context across steps and turns, which is what makes multi-step tasks reliable.',
        'One shared, secured instance instead of a Redis per team.'
      ],
      config: {
        sw: 'redis_stack_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['redis_stack_enabled', 'true', 'On by default.'],
          ['redis_stack_namespace', '"redis"', ''],
          ['redis_stack_persistence_size', '"10Gi"', 'Persistent volume.'],
          ['redis_stack_storage_class', '""', 'Empty uses the cluster default.'],
          ['redis_stack_resources', '250m / 512Mi to 2 CPU / 2Gi', 'Requests to limits.'],
          ['Image', 'redis/redis-stack-server:7.4.0-v8', '']
        ],
        snippet: `# Full URL, with password, from the Secret
kubectl get secret redis-stack-server-credentials -n redis \\
  -o jsonpath='{.data.REDIS_URL}' | base64 -d
# redis://default:<password>@redis-stack-server.redis.svc.cluster.local:6379`
      },
      connect: [['Service', 'redis-stack-server.redis.svc.cluster.local:6379'], ['Credentials', 'Secret redis-stack-server-credentials in namespace redis']],
      intel: [
        { k: 'fact', t: 'Password authentication is on, the Service is ClusterIP and a NetworkPolicy is applied, so Redis is not reachable from outside the cluster.', s: 'at:docs/backend-connection-reference.md' },
        { k: 'fact', t: 'Reachable from any namespace labelled for the Istio ambient mesh, with strict mTLS.', s: 'at:docs/backend-connection-reference.md' },
        { k: 'pos', t: 'No Intel-specific tuning in the repository. In-memory state is a CPU and memory workload, part of the control plane that the toolkit argues belongs on Xeon.' }
      ],
      swap: 'Any Redis-compatible store. LiteLLM and Langfuse use their own Valkey, so replacing this affects agents only.',
      notes: ['The `default:` username is required in the URL; Redis 6+ rejects the `redis://:<password>@` form.'],
      src: ['at:docs/backend-connection-reference.md', 'at:roles/redis_stack/defaults/main.yaml', 'at:docs/single-node-deployment.md']
    },
    {
      id: 'pgvector', name: 'PostgreSQL + pgvector', block: 'memory', repo: 'at', status: 'on',
      tagline: 'Long-term memory: durable knowledge and semantic search across sessions.',
      what: 'A PostgreSQL 16 instance with the pgvector extension, database `agentdb`, in its own namespace. Agents store embeddings, documents and facts here for retrieval-augmented generation and for memory that outlives a session or user.',
      why: 'Long-term memory needs durability, transactions and SQL as well as similarity search. PostgreSQL is already approved in most enterprises, so pgvector adds vectors without adding a new database to operate.',
      biz: [
        'Agents answer from company knowledge and remember past interactions.',
        'Uses a database operations teams already know how to back up and secure.',
        'Knowledge stays inside the perimeter.'
      ],
      config: {
        sw: 'pgvector_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['pgvector_enabled', 'true', 'On by default.'],
          ['pgvector_database / pgvector_username', '"agentdb" / "agentuser"', ''],
          ['pgvector_storage_size', '"20Gi"', ''],
          ['pgvector_version', '"16"', 'Image `pgvector/pgvector:pg16`.'],
          ['pgvector_resources', '250m / 512Mi to 2 CPU / 2Gi', 'Requests to limits.'],
          ['pgvector_parameters', '{}', 'PostgreSQL server settings.']
        ],
        snippet: `kubectl get secret pgvector-credentials -n pgvector \\
  -o jsonpath='{.data.DATABASE_URL}' | base64 -d
# postgresql://agentuser:<password>@pgvector.pgvector.svc.cluster.local:5432/agentdb`
      },
      connect: [['Host', 'pgvector.pgvector.svc.cluster.local:5432'], ['Database', 'agentdb'], ['Credentials', 'Secret pgvector-credentials in namespace pgvector']],
      intel: [
        { k: 'fact', t: 'The catalog ships `bge-base-en` (embedding) and `bge-reranker` models, so embeddings for this store can be produced on the same Xeon cluster.', s: 'inf:model_manager/models.yaml' },
        { k: 'pos', t: 'Embedding, vector search and reranking are all CPU-friendly. A complete RAG loop runs on Xeon with no accelerator.' }
      ],
      swap: 'Milvus, Qdrant, Weaviate or Chroma can run alongside; only application code changes.',
      notes: ['This instance is for agent data. The platform\'s own PostgreSQL (CloudNativePG) is reserved for Keycloak, LiteLLM and Langfuse.'],
      src: ['at:docs/backend-connection-reference.md', 'at:roles/pgvector/defaults/main.yaml', 'tm:docs/reference/integration.md']
    },

    /* ───────────── 6. Observability ───────────── */
    {
      id: 'langfuse', name: 'Langfuse', block: 'observe', repo: 'inf', status: 'on',
      tagline: 'LLM-native tracing: every prompt, token, cost and agent step.',
      what: 'Langfuse is installed whenever LiteLLM is on. LiteLLM sends it a trace for each call with no client-side code: prompt, response, token counts, latency and cost, grouped into the chain of calls an agent made.',
      why: 'Agents fail in ways infrastructure metrics cannot show: a wrong tool choice, a loop, a degraded prompt. Debugging and governing them needs a trace of the reasoning chain.',
      biz: [
        'Cost and usage per team, key and model for chargeback.',
        'An audit trail of what each agent was asked and what it did.',
        'Faster root-cause analysis when an agent misbehaves.'
      ],
      config: {
        sw: 'langfuse_enabled', file: 'env/<name>/config.inference.yaml',
        rows: [
          ['langfuse_enabled', 'on with LiteLLM', '`false` turns tracing off.'],
          ['langfuse_namespace', '"langfuse"', ''],
          ['langfuse_hostname', 'langfuse.<base_domain_name>', ''],
          ['langfuse_admin_email', 'admin@<base_domain_name>', 'Password from the `LANGFUSE_ADMIN_PASSWORD` environment variable.']
        ],
        snippet: `# Nothing to instrument: calls through LiteLLM are traced.
open https://langfuse.<base_domain_name>`
      },
      connect: [['UI', 'https://langfuse.<base_domain_name>'], ['Storage', 'Platform PostgreSQL, Valkey and the S3 object store (SeaweedFS)']],
      intel: [
        { k: 'fact', t: 'Router latency and token metrics flow to Langfuse and Prometheus through the standard gateway telemetry pipeline.', s: 'at:docs/hybrid-router.md' },
        { k: 'pos', t: 'Traces give the evidence for the routing story: tokens per second and cost per tier on Xeon, measured on the customer\'s own traffic.' }
      ],
      swap: 'Phoenix or Arize via OpenInference, OpenLLMetry to your own OTEL collector, or any tool that accepts the OpenAI client.',
      notes: [],
      src: ['tm:docs/reference/integration.md', 'inf:components.yaml', 'inf:config.yaml']
    },
    {
      id: 'obs', name: 'Prometheus, Grafana, Loki & Tempo', block: 'observe', repo: 'tm', status: 'on',
      tagline: 'Metrics, logs and traces for the platform, with dashboards pre-wired.',
      what: 'The `observability` component installs Prometheus for metrics, Loki for logs, Tempo for traces, OpenTelemetry collection and Grafana, with all three already added as data sources. It runs in the `monitoring` namespace.',
      why: 'These are the de facto open standards, so the stack plugs into monitoring an enterprise already runs.',
      biz: [
        'Operations teams get visibility on day one, with no custom instrumentation.',
        'Capacity decisions are based on measured utilisation.'
      ],
      config: {
        sw: 'observability_enabled: true', file: 'env/<name>/global_config.yaml',
        rows: [
          ['observability_enabled', 'true', ''],
          ['observability_prometheus_retention', '"30d"', 'Optional.'],
          ['observability_prometheus_storage_size', '"50Gi"', 'Optional.'],
          ['observability_grafana_sso', '= keycloak_enabled', '`false` leaves only the local admin.'],
          ['object_store_backend', '"seaweedfs"', 'S3 store for Loki, Tempo and Langfuse; or `external`.']
        ],
        snippet: `kubectl -n monitoring get secret grafana-admin-credentials \\
  -o jsonpath='{.data.password}' | base64 -d
./es_auto_installer.sh validate observability`
      },
      connect: [['Grafana', 'https://grafana.<base_domain_name>/'], ['Namespace', 'monitoring']],
      intel: [
        { k: 'fact', t: 'The NRI reserved-CPU profiles `observability` (16) and `full` (20) exist to size the cores this stack needs, so monitoring never competes with model balloons.', s: 'tm:docs/configuration/nri-cpu-balloons.md' },
        { k: 'pos', t: 'Observability is sized into the CPU plan up front, which is easy to overlook when building from scratch.' }
      ],
      swap: 'Disable it and scrape with your existing Prometheus, or point the object store at external S3.',
      notes: ['Grafana SSO settings apply on a fresh install of `observability` on Kubernetes; tear down and reinstall the component to change them.'],
      src: ['tm:docs/configuration/observability.md', 'tm:configs/defaults/global_config.yaml']
    },
    {
      id: 'validate', name: 'Preflight & stack validation', block: 'observe', repo: 'at', status: 'on',
      tagline: 'Node readiness before install, component health after.',
      what: 'A preflight checks every node before installation and writes an HTML, JSON and text health report. After install, `validate` runs each enabled component\'s own checks, from Kubernetes and storage up to a real chat request through the guardrail.',
      why: 'Most failed AI deployments fail on basics: clock sync, DNS, swap, disk. Catching them first, and proving health afterwards, is what makes a one-command install trustworthy.',
      biz: [
        'Fewer failed installs and support escalations.',
        'A repeatable acceptance test for handover to operations.'
      ],
      config: {
        sw: 'node_preflight_enabled: true', file: 'env/<name>/config.agent-toolkit.yaml',
        rows: [
          ['node_preflight_enabled', 'true', 'Report only; no result stops the install.'],
          ['FAIL checks', '—', 'Time sync, kubelet DNS, unfinished Kubernetes install, node connection, swap, disk under 10% free, external DNS, gateway reachable.'],
          ['WARN checks', '—', 'CPU governor not `performance`, THP `always`, invalid Hugging Face token.'],
          ['Report', 'env/<name>/logs/health-report-latest.{json,html,txt}', '']
        ],
        snippet: `./es_auto_installer.sh validate agent-toolkit
./es_auto_installer.sh validate litellm --only   # one component
# healthy stack ends with failed=0`
      },
      connect: [['Playbook', 'ext/enterprise.agent-toolkit/playbooks/preflight-check.yml']],
      intel: [
        { k: 'fact', t: 'The preflight inspects Xeon-relevant settings: CPU frequency governor, transparent huge pages and NUMA topology.', s: 'at:docs/validate-stack.md' },
        { k: 'fact', t: 'Validation confirms NRI policy readiness and the CPU feature labels on nodes.', s: 'at:docs/validate-stack.md' },
        { k: 'pos', t: 'Intel platform tuning advice is delivered as an automated check instead of a document.' }
      ],
      swap: 'Run the preflight standalone at any time, or disable it.',
      notes: ['Not in this release: burn tests, proxy checks and a post-deploy report file.'],
      src: ['at:docs/validate-stack.md', 'at:playbooks/preflight-check.yml']
    },

    /* ───────────── 7. Deploy ───────────── */
    {
      id: 'installer', name: 'Toolkit Manager', block: 'deploy', repo: 'tm', status: 'on',
      tagline: 'One CLI that installs, validates, scales and removes every layer.',
      what: 'Toolkit Manager is a shell entry point (`toolkit_manager.sh`, formerly `es_auto_installer.sh`) that drives Ansible. It installs ordered layers: infrastructure, platform, inference, then the Agent Toolkit. `init` clones the solution repositories at pinned revisions and seeds editable settings under `env/<name>/`.',
      why: 'The hard part of an agent platform is the integration between twenty open-source projects. A layered installer with dependency resolution turns that into a repeatable, reversible operation.',
      biz: [
        'Base stack live in hours, against the three to six months the README estimates for building from scratch.',
        'Dev, staging and production are managed from one machine with isolated settings.',
        'Apache 2.0, so no licence cost and no lock-in.'
      ],
      config: {
        sw: './es_auto_installer.sh install agent-toolkit', file: 'env/<name>/',
        rows: [
          ['global_config.yaml', 'environment-wide', 'Domain, TLS, proxy, storage, CPU policy, platform switches.'],
          ['config.inference.yaml', 'inference layer', 'Gateway provider, KServe, LiteLLM, Langfuse, semantic router.'],
          ['config.agent-toolkit.yaml', 'agent layer', 'Memory, sandbox, OpenShell, KubeRay, guardrail, hybrid router, default model.'],
          ['models.yaml', 'model catalog', 'Models and runtimes.'],
          ['nodes.yaml', 'machines', 'Control-plane and worker nodes; empty means localhost.']
        ],
        snippet: `git clone https://github.com/intel/toolkit-manager.git && cd toolkit-manager   # formerly enterprise-ai-solutions
./es_auto_installer.sh configure                 # one-time machine prep
./es_auto_installer.sh init agent-toolkit        # creates env/local/
./es_auto_installer.sh install agent-toolkit     # infra -> platform -> inference -> agent
export KUBECONFIG=$PWD/env/local/kubeconfig.yaml`
      },
      connect: [['Commands', 'configure, init, show, install, teardown, validate, status, add-node, remove-node'], ['Logs', 'env/<name>/logs/']],
      intel: [
        { k: 'fact', t: 'Described as the integration and automation layer across Intel\'s AI portfolio: Inference Toolkit, Chatbot Toolkit and Agent Toolkit.', s: 'tm:docs/overview/meet.md' },
        { k: 'fact', t: 'A first install of infrastructure, platform and inference takes up to an hour, mostly image downloads; model downloads come on top.', s: 'tm:docs/faq-and-troubleshooting/frequently-asked-questions.md' },
        { k: 'pos', t: 'One installer across three Intel solution layers means a customer who starts with inference can add agents or RAG later without re-platforming.' }
      ],
      swap: 'Every component is one Ansible role with install, teardown and validate tasks; add or replace roles without touching the dispatcher.',
      notes: ['Settings precedence, highest first: CLI `-e`, `nodes.yaml`, `global_config.yaml`, `config.<layer>.yaml`, role defaults.', 'Do not clone the solution repositories yourself to deploy them; `init` fetches them.'],
      src: ['tm:docs/reference/architecture.md', 'tm:docs/getting-started/agent-toolkit.md', 'tm:docs/overview/meet.md']
    },
    {
      id: 'kubernetes', name: 'Kubernetes & storage', block: 'deploy', repo: 'tm', status: 'on',
      tagline: 'Upstream Kubernetes on your servers, or the cluster you already run.',
      what: 'The infrastructure layer installs upstream Kubernetes with Kubespray on localhost or over SSH, with Calico networking and containerd. Alternatively it deploys onto an existing cluster, including OpenShift. Storage can be local-path, NFS, Ceph, NetApp ONTAP or your own CSI driver.',
      why: 'Kubernetes is the common substrate for every component in the stack and the one most enterprises already operate.',
      biz: [
        'Runs on bare metal, private cloud or an existing cluster, so it fits current estate and skills.',
        'Scale from one node to many without changing the stack.'
      ],
      config: {
        sw: 'existing_kubernetes / nodes.yaml', file: 'env/<name>/global_config.yaml',
        rows: [
          ['kubernetes_version', '1.35.4', 'Kubespray `v2.31.0`.'],
          ['kubernetes_cni', 'calico', 'Enforces NetworkPolicy, which the sandboxes rely on.'],
          ['existing_kubernetes', '""', 'Path to a kubeconfig to skip Kubespray and use your cluster.'],
          ['storage_backend', 'local-path', '`nfs`, `ceph`, `netapp-trident` or `custom`.'],
          ['node_topology_enabled', 'true', 'Platform pods on control-plane nodes, inference on workers (soft).'],
          ['enforce_pss', 'true', 'Pod Security labels on every namespace the installer creates.']
        ],
        snippet: `# env/<name>/nodes.yaml
nodes_control_plane:
  - { ip: 10.0.1.10, hostname: cp1 }
nodes_workers:
  - { ip: 10.0.1.20, hostname: worker1 }
  - { ip: 10.0.1.21, hostname: worker2 }`
      },
      connect: [['Kubeconfig', 'env/<name>/kubeconfig.yaml'], ['Add capacity', './toolkit_manager.sh add-node / remove-node']],
      intel: [
        { k: 'fact', t: 'Supported operating systems are Ubuntu 22.04 and 24.04 on Intel Xeon; minimum 48 cores, recommended 96 or more.', s: 'at:docs/prerequisites.md' },
        { k: 'fact', t: 'The rack-scale path (Calico BGP, Ceph on a 100G to 800G fabric, Intel E810-C NICs) reports 83 Gbit/s cross-leaf and 1.42 GB/s Ceph sequential write in Intel Lab201, and is marked not available in this release.', s: 'at:README.md' },
        { k: 'pos', t: 'High core counts and large memory per socket let a single Xeon node host the control plane and a 14B model together, which keeps a pilot to one server.' }
      ],
      swap: 'Bring your own cluster, CNI-compatible network and CSI storage.',
      notes: ['Rack-scale networking is not in this release.'],
      src: ['tm:docs/reference/architecture.md', 'at:docs/prerequisites.md', 'tm:configs/defaults/global_config.yaml']
    },
    {
      id: 'platform', name: 'Platform services & mesh', block: 'deploy', repo: 'tm', status: 'on',
      tagline: 'The shared services every layer relies on: certificates, mesh, database, object store, console.',
      what: 'The platform layer installs cert-manager, Istio in ambient mode, MetalLB, PostgreSQL (CloudNativePG), SeaweedFS object storage, metrics-server and the Headlamp web console, with KEDA autoscaling and Velero backup as opt-ins.',
      why: 'These are the unglamorous prerequisites that consume most of a build-it-yourself schedule. Ambient mesh gives mutual TLS between services with no sidecars to inject or restart.',
      biz: [
        'Encryption between services by default, which shortens security review.',
        'Backup, autoscaling and a web console are switches, not projects.'
      ],
      config: {
        sw: 'one switch each', file: 'env/<name>/global_config.yaml',
        rows: [
          ['istio_enabled', 'true', 'Ambient mesh, mesh-wide mTLS.'],
          ['headlamp_enabled', 'true', 'Kubernetes web UI with Keycloak sign-in.'],
          ['metrics_server_enabled', 'true', ''],
          ['keda_enabled', 'false', 'Event-driven autoscaling.'],
          ['velero_enabled', 'false', 'Backup and restore; needs CSI-snapshot storage.'],
          ['intel_gpu_plugin_enabled', 'true', 'Intel GPU device plugin. Installs only on nodes that Node Feature Discovery labelled with an Intel GPU, and advertises `gpu.intel.com/xe`. Not installed on OpenShift.'],
          ['http_proxy / https_proxy / no_proxy', 'unset', 'Corporate proxy. `no_proxy` must list the service and pod CIDRs and node subnets.']
        ],
        snippet: `# Put your own agent namespace in the mesh
kubectl label namespace my-agents istio.io/dataplane-mode=ambient`
      },
      connect: [['Mesh', 'namespaces labelled istio.io/dataplane-mode=ambient'], ['Console', 'Headlamp, signed in through Keycloak']],
      intel: [
        { k: 'fact', t: 'Toolkit namespaces run in the Istio ambient mesh with strict mTLS; sandboxes deliberately run outside it so their NetworkPolicy is enforced.', s: 'at:docs/backend-connection-reference.md' },
        { k: 'pos', t: 'Sidecar-less mesh keeps per-pod overhead off the cores reserved for models.' }
      ],
      swap: 'Keep your own cert-manager and load balancer on an existing cluster; switch optional services off individually.',
      notes: [],
      src: ['tm:docs/overview/meet.md', 'tm:configs/defaults/global_config.yaml', 'at:config.yaml']
    },
    {
      id: 'compose', name: 'Docker Compose path', block: 'deploy', repo: 'at', status: 'opt',
      tagline: 'The same stack on one machine, with no Kubernetes.',
      what: 'A Compose deployment that mirrors the Kubernetes stack: LiteLLM, model containers, PostgreSQL with pgvector, Redis Stack and Langfuse, with ports exposed on the host. A config file selects models and the serving engine, vLLM or OpenVINO Model Server.',
      why: 'A developer or a demo does not need a cluster. A lower-complexity path makes the stack easy to learn and to automate in CI.',
      biz: [
        'Fast proofs of concept on a single server.',
        'A low-friction way for developers to learn the stack before production.'
      ],
      config: {
        sw: './docker/deploy.sh', file: 'docker/config.cfg',
        rows: [
          ['hugging_face_token', 'required', ''],
          ['serving_engine', 'vllm', '`vllm` or `openvino`. Applications always talk to LiteLLM on port 4000, so switching changes no client code.'],
          ['models', 'Qwen/Qwen2.5-Coder-14B-Instruct', 'Comma-separated Hugging Face IDs, no spaces.'],
          ['Tuned configs', 'model-configs.yaml / ovms-model-configs.yaml', 'Per-model arguments and memory.']
        ],
        snippet: `# docker/config.cfg
hugging_face_token=hf_...
serving_engine=openvino
models=OpenVINO/Qwen3-8B-int4-ov      # pre-converted IR: fastest start

./docker/deploy.sh`
      },
      connect: [['Gateway', 'http://localhost:4000 (UI at /ui)'], ['Master key', 'LITELLM_MASTER_KEY in docker/.env']],
      intel: [
        { k: 'fact', t: 'OpenVINO Model Server is a first-class engine here; INT4 pre-converted models start in minutes on a fraction of the memory.', s: 'at:docker/README.md' },
        { k: 'fact', t: 'Requirements: 96 or more cores, 128 GB RAM for one model and 256 GB for two or more.', s: 'at:docker/README.md' },
        { k: 'pos', t: 'OpenVINO INT4 on a single Xeon server is the quickest way to show CPU inference to a sceptical audience.' }
      ],
      swap: 'Move to Kubernetes for high availability, multi-node and SLAs; the gateway contract is the same.',
      notes: ['Speech-to-text (`whisper-small`) is not supported on the OpenVINO engine.', 'Converting a non-OpenVINO checkpoint on first start can take 30 minutes or more.'],
      src: ['at:docker/README.md', 'at:docker/docker-compose.yml']
    }
  ];

  /* ───────────── Flows ───────────── */
  const flows = [
    {
      id: 'request', name: 'An agent request, end to end', time: 'Runtime',
      summary: 'What happens between an agent asking a question and getting an answer, in the default LiteLLM mode.',
      steps: [
        { actor: 'Agent', title: 'Call the gateway', c: ['litellm'], text: 'Your agent, built on LangGraph, CrewAI or any OpenAI-compatible client, sends a chat completion to `https://litellm.<domain>/v1` with its virtual key.', tech: 'POST /v1/chat/completions\nAuthorization: Bearer sk-<virtual-key>\n{"model": "hybrid-router", "messages": [...]}', value: 'The agent needs a URL and a key. Nothing about the hardware or model leaks into the code.' },
        { actor: 'Edge', title: 'TLS and rate limit', c: ['edge'], text: 'Envoy Gateway terminates TLS, matches the `litellm` host and applies a per-client rate limit. Only this component has an external address.', tech: 'Gateway/eg-gateway · HTTPRoute/litellm -> litellm:4000\nlitellm-rate-limit: 600 requests / Minute per client IP', value: 'One public surface to secure.' },
        { actor: 'Gateway', title: 'Authenticate and meter', c: ['litellm', 'keycloak'], text: 'LiteLLM validates the virtual key against its database, checks the key\'s model allow-list and budget, and records spend. An invalid key stops here with HTTP 401.', tech: 'Virtual keys carry models, max_budget and an alias for spend tracking.', value: 'Every agent has its own identity and spending cap.' },
        { actor: 'Guardrail', title: 'Screen the prompt', c: ['guardrails'], text: 'The `content_safety` guardrail sends the prompt to the guard model. Safe requests continue. Unsafe ones return an error with the block reason, and the main model never sees them.', tech: 'pre_call hook -> ai-gateway -> qwen3guard (Qwen3Guard-Gen-0.6B)\nfail-closed on timeout, non-2xx or unparseable verdict', value: 'Policy is enforced centrally and cannot be skipped by an application.' },
        { actor: 'Router', title: 'Choose the model', c: ['hybrid-router', 'vllm-sr'], text: 'Because the agent asked for `hybrid-router`, the prompt is classified by complexity and the bandit picks the most efficient real model in that tier. A cached answer in Valkey is returned immediately.', tech: 'classify() -> SIMPLE | MEDIUM | COMPLEX | REASONING\npick_model() -> Thompson sampling over tier candidates', value: 'Hard prompts get capable models; easy ones do not pay for them.' },
        { actor: 'AI gateway', title: 'Pick the replica', c: ['ai-gateway'], text: 'The internal Envoy AI Gateway matches the model\'s route. For LLMs the KServe endpoint picker selects the replica with the best queue depth and KV-cache state.', tech: 'AIGatewayRoute/aigw-<model> -> InferencePool -> EPP -> <pod-ip>:8000', value: 'The same servers serve more requests.' },
        { actor: 'Model on Xeon', title: 'Generate', c: ['runtimes', 'nri', 'model-manager'], text: 'The model runs in an Intel Inference Microservices or vLLM container pinned to physical cores on one NUMA node, on a node with AMX. It returns tokens, including tool calls in the format the agent framework expects.', tech: 'cpuset from model-balloon-tpN · bfloat16 · require_amx nodeAffinity\n--tool-call-parser matched to the model family', value: 'This request is served on Xeon; a GPU-served model is reached through the same gateway.' },
        { actor: 'Telemetry', title: 'Trace and learn', c: ['langfuse', 'obs'], text: 'LiteLLM writes the trace to Langfuse and metrics to Prometheus. The router uses the measured time per token to update its bandit for next time.', tech: 'reward = target_tpt / (target_tpt + time_per_token)', value: 'Cost, latency and behaviour are recorded for every call.' }
      ]
    },
    {
      id: 'code', name: 'Running agent-written code safely', time: 'Runtime',
      summary: 'How a coding or data agent executes generated code without touching the host.',
      steps: [
        { actor: 'Agent', title: 'Decide to run code', c: ['runtimes'], text: 'The model returns a tool call such as "run this Python". The agent framework hands it to the sandbox client.', tech: 'pip install k8s-agent-sandbox==1.0.10', value: 'Agents can verify their own work.' },
        { actor: 'Router', title: 'Request a sandbox', c: ['agent-sandbox'], text: 'The client calls the sandbox router with a Kubernetes ServiceAccount token. The router is the only component that talks to the Kubernetes API, so the agent needs no cluster permissions.', tech: 'sandbox-router-svc.agent-sandbox-system.svc.cluster.local:8080\ncreates a SandboxClaim', value: 'Application teams are not handed cluster rights.' },
        { actor: 'Controller', title: 'Claim a warm pod', c: ['agent-sandbox', 'kata'], text: 'The controller assigns a pre-started pod from the warm pool. With Kata enabled and `kata-pool` chosen, that pod is a microVM with its own kernel.', tech: 'python-pool (5 ready) · kata-pool (1 ready)\nrunAsNonRoot, capabilities drop ALL, 1 CPU / 1Gi limit', value: 'No cold start, and isolation can be raised per workload.' },
        { actor: 'Sandbox', title: 'Execute', c: ['agent-sandbox'], text: 'The command runs inside the sandbox. It can install packages and write files. It can reach public addresses only; private ranges, the node and cluster services are blocked.', tech: 'POST /execute {"command": "..."} -> {stdout, stderr, exit_code}', value: 'A mistake or an attack is contained to one disposable pod.' },
        { actor: 'Agent', title: 'Read the result, then discard', c: ['agent-sandbox', 'redis'], text: 'Output returns to the agent, which may store it in session memory and iterate. `terminate()` deletes the sandbox and the pool refills.', tech: 'sandbox.terminate()', value: 'Nothing persists between tasks unless you choose to keep it.' }
      ]
    },
    {
      id: 'policy', name: 'Policy-enforced sandbox with OpenShell', time: 'Runtime · optional',
      summary: 'For agents that need outbound access and model calls under an explicit policy.',
      steps: [
        { actor: 'Operator', title: 'Create a sandbox with a policy', c: ['openshell'], text: 'An admin, CI job or orchestrator asks the OpenShell gateway for a sandbox, attaching the GenAI provider and an egress policy.', tech: 'openshell sandbox create --provider genai-gateway --policy policy.yaml', value: 'Access is declared up front and reviewable.' },
        { actor: 'Controller', title: 'Build the pod', c: ['agent-sandbox', 'openshell'], text: 'OpenShell creates a Sandbox resource; the Agent Sandbox controller turns it into a pod in `openshell-sandboxes`, with the supervisor beside the agent process.', tech: 'agents.x-k8s.io/v1beta1 Sandbox · NetworkPolicy eat-openshell-sandbox-pods', value: 'Reuses the same controller as plain sandboxes.' },
        { actor: 'Supervisor', title: 'Fetch policy and credentials', c: ['openshell'], text: 'The supervisor retrieves the policy and provider credential over mutual TLS. The agent process is given only a placeholder.', tech: 'gRPC over mTLS, secret openshell-client-tls', value: 'The real key is never inside the sandbox.' },
        { actor: 'Agent', title: 'Call a model', c: ['litellm', 'openshell'], text: 'The agent calls the model with the placeholder. The supervisor rewrites it to the dedicated virtual key and forwards to LiteLLM, where the key\'s budget and model list apply.', tech: 'Authorization: Bearer <placeholder> -> virtual key openshell-sandboxes (budget 50)', value: 'Sandbox spend is capped and attributable.' },
        { actor: 'Supervisor', title: 'Filter everything else', c: ['openshell', 'platform'], text: 'Any other connection is denied unless the policy allows that host, binary and HTTP method or path. Allowed traffic leaves through the corporate proxy.', tech: 'egress default-deny · L7 rules · Landlock · seccomp', value: 'Data exfiltration paths are closed by default.' }
      ]
    },
    {
      id: 'memory', name: 'Memory and retrieval', time: 'Runtime',
      summary: 'How an agent remembers within a task and across sessions.',
      steps: [
        { actor: 'Agent', title: 'Load session state', c: ['redis'], text: 'At the start of a turn the agent loads its checkpoint and recent conversation from Redis.', tech: 'redis://default:<pw>@redis-stack-server.redis.svc.cluster.local:6379', value: 'Multi-step tasks resume where they left off.' },
        { actor: 'Agent', title: 'Embed the question', c: ['runtimes', 'litellm'], text: 'The agent requests an embedding through the gateway. An embedding model from the catalog serves it on CPU.', tech: 'POST /v1/embeddings · model bge-base-en (direct routing)', value: 'Retrieval adds no accelerator cost.' },
        { actor: 'Store', title: 'Search long-term memory', c: ['pgvector'], text: 'The embedding is matched against stored knowledge and past interactions in pgvector, with ordinary SQL filters for tenant or permissions.', tech: 'postgresql://agentuser:<pw>@pgvector.pgvector.svc.cluster.local:5432/agentdb', value: 'Answers are grounded in company data that stays in the perimeter.' },
        { actor: 'Model', title: 'Answer with context', c: ['hybrid-router', 'runtimes'], text: 'Retrieved passages go into the prompt, optionally after reranking with `bge-reranker`, and the model answers.', tech: 'optional rerank: bge-reranker', value: 'Fewer wrong answers on domain questions.' },
        { actor: 'Agent', title: 'Write back', c: ['redis', 'pgvector', 'langfuse'], text: 'The turn is saved to Redis. Facts worth keeping are embedded and written to pgvector. The whole exchange is traced in Langfuse.', tech: '', value: 'The agent improves with use, and every step is auditable.' }
      ]
    },
    {
      id: 'install', name: 'From bare metal to a running stack', time: 'Day 0',
      summary: 'The installation path a platform engineer follows.',
      steps: [
        { actor: 'Engineer', title: 'Prepare the machine', c: ['installer', 'kubernetes'], text: 'Clone Toolkit Manager and run `configure`, which installs Python, `yq`, `kubectl` and `helm`. Meet the prerequisites: Ubuntu 22.04 or 24.04 on Xeon, a Hugging Face token, SSH keys for multi-node.', tech: './es_auto_installer.sh configure', value: 'One repository to start from.' },
        { actor: 'Engineer', title: 'Initialise the environment', c: ['installer'], text: '`init agent-toolkit` clones the inference and agent repositories at pinned revisions and seeds the settings files under `env/local/`.', tech: './es_auto_installer.sh init agent-toolkit', value: 'Versions that were validated together.' },
        { actor: 'Engineer', title: 'Set what differs', c: ['edge', 'platform'], text: 'The defaults work as they are. Typically you set the domain, TLS certificate and proxy, list nodes for multi-node, and flip optional switches such as Kata, OpenShell or KubeRay.', tech: 'env/local/global_config.yaml · config.agent-toolkit.yaml · nodes.yaml', value: 'Configuration is a handful of readable switches.' },
        { actor: 'Installer', title: 'Preflight', c: ['validate'], text: 'Node readiness is checked and reported: time sync, DNS, swap, disk, CPU governor, huge pages, NUMA topology.', tech: 'env/local/logs/health-report-latest.html', value: 'Problems surface before an hour-long install, not during it.' },
        { actor: 'Installer', title: 'Install the layers', c: ['kubernetes', 'platform', 'nri', 'ai-gateway', 'litellm', 'runtimes'], text: 'Layers install in order: infrastructure, platform, inference, then the agent layer. The default model and the guard model are downloaded and served.', tech: './es_auto_installer.sh install agent-toolkit\ninfrastructure -> platform -> inference -> agent-toolkit', value: 'Hours to a working stack.' },
        { actor: 'Engineer', title: 'Validate and hand over', c: ['validate', 'litellm'], text: '`validate` runs every component\'s checks, ending with a real chat request through the guardrail. List models at the gateway and mint virtual keys for agent teams.', tech: './es_auto_installer.sh validate agent-toolkit   # failed=0', value: 'A repeatable acceptance test.' },
        { actor: 'Engineer', title: 'Add models and capacity', c: ['model-manager', 'kubernetes'], text: 'Deploy further models from the catalog and add nodes as demand grows. Teardown removes one layer or the whole cluster.', tech: './model-manager deploy qwen3-coder-30b\n./toolkit_manager.sh add-node', value: 'Grows with adoption.' }
      ]
    },
    {
      id: 'fanout', name: 'Parallel tool fan-out', time: 'Runtime · optional',
      summary: 'A research or ingestion agent running many actions at once.',
      steps: [
        { actor: 'Agent', title: 'Plan the work', c: ['hybrid-router'], text: 'A reasoning-tier model breaks the task into independent sub-tasks, for example twenty sources to read.', tech: 'tier REASONING', value: 'The expensive model is used once, for planning.' },
        { actor: 'Agent', title: 'Submit to Ray', c: ['kuberay'], text: 'The agent connects to the Ray head and submits the sub-tasks as remote functions.', tech: 'ray.init("ray://ray-cluster-head-svc.ray-system.svc.cluster.local:10001")', value: 'Parallelism without building a job system.' },
        { actor: 'Workers', title: 'Execute in parallel', c: ['kuberay', 'mcp', 'agent-sandbox'], text: 'Workers call tools, MCP servers or sandboxes concurrently, and use small models through the gateway for extraction. The autoscaler adds workers up to the ceiling.', tech: 'workers 1 to 4, 2 CPU / 4Gi each by default', value: 'Task time falls roughly with the number of cores applied.' },
        { actor: 'Agent', title: 'Synthesise', c: ['hybrid-router', 'pgvector', 'langfuse'], text: 'Results return to the agent, which stores them and asks a capable model for the final answer with citations.', tech: '', value: 'Hours of analyst work become minutes.' }
      ]
    }
  ];

  /* ───────────── Personas ───────────── */
  const personas = [
    { id: 'cio', name: 'CIO / CTO', kind: 'Decides', asks: 'How fast, how much, and are we locked in?',
      cares: ['Time to first production agent', 'Total cost and GPU dependency', 'Lock-in and data residency'],
      gets: ['A base stack in hours, which the README sets against three to six months of integration work.', 'Hybrid inference: CPU-efficient serving on Xeon servers that may already be owned, with GPU and cloud models on the same gateway where they are needed.', 'Apache 2.0 and swappable components, running fully on-premises.'],
      start: [['Overview', 'index.html'], ['Build vs. from scratch', 'index.html#compare'], ['Solutions', 'solutions.html']], comps: ['installer', 'hybrid-router', 'runtimes'] },
    { id: 'ciso', name: 'CISO / security architect', kind: 'Approves', asks: 'What can an agent reach, and what can it leak?',
      cares: ['Isolation of generated code', 'Credential exposure', 'Auditability and content policy'],
      gets: ['Sandboxed execution with default network blocks, optional microVM isolation and optional egress allow-lists.', 'Per-agent virtual keys with budgets; with OpenShell the real key never enters the sandbox.', 'Fail-closed content guardrail, mutual TLS between services, and a trace of every model call.'],
      start: [['Sandbox flow', 'flows.html#code'], ['OpenShell policy flow', 'flows.html#policy'], ['Guardrail', 'components.html#guardrails']], comps: ['agent-sandbox', 'kata', 'openshell', 'guardrails', 'litellm'] },
    { id: 'platform', name: 'Platform / infrastructure engineer', kind: 'Builds', asks: 'How do I install it, size it and keep it healthy?',
      cares: ['Repeatable install on bare metal or an existing cluster', 'CPU and memory sizing per model', 'Upgrades, backup and teardown'],
      gets: ['One CLI with layered install, validate and teardown, and isolated environments per stage.', 'NUMA-aware pinning and a model catalog that sizes CPU and memory, with pre-flight checks.', 'A switch per optional service, and a kubeconfig path to use your own cluster.'],
      start: [['Learning path', 'learn.html'], ['Install flow', 'flows.html#install'], ['Deploy & configure', 'deploy.html'], ['NRI CPU balloons', 'components.html#nri']], comps: ['installer', 'kubernetes', 'nri', 'model-manager', 'validate'] },
    { id: 'dev', name: 'AI / agent developer', kind: 'Uses', asks: 'What do I point my framework at?',
      cares: ['A stable OpenAI-compatible endpoint', 'Tool calling that works', 'Memory, code execution and traces without building them'],
      gets: ['A base URL and a virtual key that work with LangGraph, CrewAI, the OpenAI Agents SDK and others.', 'A tool-calling model on install, with parsers matched to each model family.', 'Redis, pgvector, a sandbox SDK and Langfuse traces, each one a connection string away.'],
      start: [['Request flow', 'flows.html#request'], ['Memory flow', 'flows.html#memory'], ['Agent Sandbox', 'components.html#agent-sandbox']], comps: ['litellm', 'redis', 'pgvector', 'agent-sandbox', 'langfuse'] },
    { id: 'ml', name: 'ML engineer', kind: 'Tunes', asks: 'Which models run well on CPU, and how do I add mine?',
      cares: ['Tokens per second and context length on Xeon', 'Adding and versioning models', 'Routing between models'],
      gets: ['Intel-validated profiles, tensor parallelism across NUMA nodes, speculative decoding and OpenVINO INT4 options.', 'A catalog entry per model and one deploy command.', 'Two routers: complexity and efficiency based, or embedding based.'],
      start: [['Model serving runtimes', 'components.html#runtimes'], ['Hybrid Router', 'components.html#hybrid-router'], ['model-manager', 'components.html#model-manager']], comps: ['runtimes', 'model-manager', 'hybrid-router', 'vllm-sr', 'nri'] },
    { id: 'sre', name: 'SRE / operations', kind: 'Runs', asks: 'How do I know it is healthy, and what does it cost?',
      cares: ['Dashboards and alerts', 'Cost per team', 'Capacity planning'],
      gets: ['Prometheus, Grafana, Loki and Tempo pre-wired with single sign-on.', 'Langfuse usage and cost per key and model.', 'A validate command that proves health after any change.'],
      start: [['Observability', 'components.html#obs'], ['Langfuse', 'components.html#langfuse'], ['Validation', 'components.html#validate']], comps: ['obs', 'langfuse', 'validate', 'platform'] },
    { id: 'field', name: 'Intel field / solutions architect', kind: 'Explains', asks: 'What is the Xeon story, and what can I show?',
      cares: ['A clear differentiator per component', 'A clear walkthrough to present', 'Honest scope of the current release'],
      gets: ['Differentiators on every component page, each marked as repository fact or positioning.', 'Step-through flows for the platform and for each solution.', 'Release limits called out, so nothing is over-promised.'],
      start: [['Architecture', 'index.html#arch'], ['All components', 'components.html'], ['Release scope', 'index.html#scope']], comps: ['nri', 'runtimes', 'hybrid-router', 'kata', 'installer'] },
    { id: 'partner', name: 'ISV / systems integrator', kind: 'Extends', asks: 'Can I build my product or practice on this?',
      cares: ['Replaceable components', 'Multi-tenant routing', 'A repeatable delivery method'],
      gets: ['A provider pattern: swap one block at a time without touching the others.', 'Gateway routing per tenant, version or canary with standard Kubernetes resources.', 'An installer that takes new layers and roles, so your solution deploys the same way.'],
      start: [['Solutions', 'solutions.html'], ['Toolkit Manager', 'components.html#installer'], ['Envoy Gateway', 'components.html#edge']], comps: ['installer', 'edge', 'litellm', 'mcp'] }
  ];

  /* ───────────── Solutions ───────────── */
  const solutions = [
    { id: 'coding', name: 'Coding agent', line: 'Generate, run, test and fix code in a loop.',
      outcome: 'Developer productivity: routine changes and test fixes are drafted and verified automatically.',
      recipe: ['runtimes', 'hybrid-router', 'agent-sandbox', 'redis', 'langfuse'], opt: ['kata', 'openshell'],
      how: 'The default `qwen2-5-coder-14b` writes code; the sandbox runs and tests it; the result feeds the next attempt. Add `qwen3-coder-30b` as the COMPLEX and REASONING tier for harder changes.',
      switches: ['agent_sandbox_enabled: true (default)', 'hybrid_router_enabled: true (default)', 'kata_containers_enabled: true for untrusted repositories'],
      flow: 'code', personas: ['dev', 'ciso'] },
    { id: 'research', name: 'Deep research agent', line: 'Multi-step research over web and internal knowledge, with citations.',
      outcome: 'Analyst time: a brief that took hours is assembled in minutes, with sources.',
      recipe: ['hybrid-router', 'pgvector', 'kuberay', 'mcp', 'langfuse'], opt: ['openshell'],
      how: 'A reasoning-tier model plans; Ray workers fetch and extract in parallel; findings are embedded into pgvector; a final call synthesises with citations.',
      switches: ['kuberay_enabled: true', 'pgvector_enabled: true (default)', 'openshell_enabled: true to allow-list outbound hosts'],
      flow: 'fanout', personas: ['dev', 'cio'] },
    { id: 'support', name: 'Customer support automation', line: 'Multi-turn resolution grounded in your knowledge base.',
      outcome: 'Handle time: common tickets are resolved or pre-drafted with the right context.',
      recipe: ['litellm', 'guardrails', 'redis', 'pgvector', 'langfuse'], opt: ['vllm-sr'],
      how: 'Redis holds the conversation; pgvector retrieves policies and past cases; the guardrail screens customer input; Langfuse records each resolution for quality review.',
      switches: ['guardrails_enabled (default with LiteLLM)', 'redis_stack_enabled: true (default)', 'pgvector_enabled: true (default)'],
      flow: 'memory', personas: ['cio', 'sre'] },
    { id: 'analyst', name: 'Enterprise data analyst', line: 'Natural language to SQL and reports across internal databases.',
      outcome: 'Self-serve analytics: business users get answers without waiting in a queue.',
      recipe: ['runtimes', 'agent-sandbox', 'mcp', 'pgvector', 'litellm'], opt: ['openshell'],
      how: 'The model writes SQL or Python; a database tool or MCP server runs queries with its own credentials; the sandbox runs analysis code; schema descriptions live in pgvector for retrieval.',
      switches: ['agent_sandbox_enabled: true (default)', 'your MCP or database tool in a mesh-labelled namespace', 'per-team virtual keys with budgets'],
      flow: 'code', personas: ['dev', 'ciso'] },
    { id: 'itops', name: 'IT operations agent', line: 'Monitoring, triage and self-healing workflows.',
      outcome: 'Mean time to resolution: first-line diagnosis and safe remediations happen automatically.',
      recipe: ['obs', 'mcp', 'agent-sandbox', 'redis', 'langfuse'], opt: ['openshell', 'kata'],
      how: 'Alerts trigger the agent; tools query metrics and logs; proposed remediations run in a policy-restricted sandbox with an explicit allow-list; every action is traced.',
      switches: ['openshell_enabled: true for egress allow-lists', 'observability_enabled: true (default)'],
      flow: 'policy', personas: ['sre', 'ciso'] },
    { id: 'private', name: 'Private, air-gapped assistant', line: 'Agents for regulated environments where nothing may leave.',
      outcome: 'Compliance: generative AI becomes usable where cloud services are not permitted.',
      recipe: ['installer', 'runtimes', 'guardrails', 'keycloak', 'obs'], opt: ['kata'],
      how: 'The full stack runs on bare-metal Xeon with local models, a local guard model, local identity and local telemetry. No external endpoint is configured in the gateway.',
      switches: ['llm_services_autodeploy_models: local models only', 'gateway_tls_mode: custom', 'http_proxy / no_proxy as required'],
      flow: 'install', personas: ['ciso', 'cio'] },
    { id: 'hybrid', name: 'Hybrid cost-optimised gateway', line: 'One endpoint that mixes Xeon, GPU and cloud models by task.',
      outcome: 'Cost: premium capacity is spent only on the prompts that need it.',
      recipe: ['litellm', 'hybrid-router', 'runtimes', 'langfuse'], opt: ['vllm-sr'],
      how: 'Register cloud or GPU models in LiteLLM beside local ones. Map SIMPLE and MEDIUM tiers to small Xeon models and COMPLEX and REASONING to larger ones. Langfuse shows the resulting cost split.',
      switches: ['hybrid_router_enabled: true (default)', 'tier_candidates per tier', 'virtual key budgets per team'],
      flow: 'request', personas: ['cio', 'ml'] }
  ];

  /* Each solution's own flow. Suggested blueprint: how the solution uses toolkit components, step by step. */
  const solutionSteps = {
    coding: [
      { actor: 'Developer', title: 'Hand over the task', c: ['edge', 'litellm'], text: 'A developer or a CI job gives the agent an issue or a failing test. The agent calls the gateway with its own virtual key.', tech: 'POST https://litellm.<domain>/v1/chat/completions\n{"model": "hybrid-router", "messages": [...], "tools": [...]}', value: 'Each coding agent has its own key, budget and audit trail.' },
      { actor: 'Gateway', title: 'Screen and route', c: ['guardrails', 'hybrid-router'], text: 'The guardrail screens the request, then the Hybrid Router classifies it. A small edit stays on the default model; a multi-file change is scored as COMPLEX.', tech: 'tier_candidates:\n  SIMPLE / MEDIUM:      [qwen2-5-coder-14b]\n  COMPLEX / REASONING:  [qwen3-coder-30b]', value: 'The larger model is used only for the changes that need it.' },
      { actor: 'Model on Xeon', title: 'Write the change', c: ['runtimes', 'nri'], text: 'The coder model generates the patch and returns a tool call asking to run the tests. The tool-call parser is matched to the model family, so the framework receives a structured call.', tech: 'qwen2-5-coder-14b · --tool-call-parser qwen3_xml · pinned to one NUMA node', value: 'Code generation runs on Xeon here; a harder tier can map to a GPU-served model.' },
      { actor: 'Sandbox', title: 'Run the tests', c: ['agent-sandbox', 'kata'], text: 'The agent claims a warm sandbox, writes the patch into it and runs the test suite. For repositories you do not trust, the same call uses the Kata pool and gets a microVM.', tech: 'client.create_sandbox(warmpool="python-pool")   # or "kata-pool"\nsandbox.commands.run("sh -c \'pip install -r requirements.txt && pytest -q\'")', value: 'Generated code never runs on a developer machine or a build server.' },
      { actor: 'Agent', title: 'Read the result and iterate', c: ['redis', 'hybrid-router'], text: 'Test output goes back to the model. The attempt history is kept in Redis so the loop can resume, and repeated failures push the next call into a harder tier.', tech: 'checkpoint in redis-stack-server.redis.svc:6379', value: 'The agent fixes its own mistakes before a human sees them.' },
      { actor: 'Reviewer', title: 'Review with the trace', c: ['langfuse'], text: 'The passing patch is proposed for review. Langfuse holds every prompt, tool call and token count behind it.', tech: 'https://langfuse.<domain>', value: 'Reviewers can see how the change was produced and what it cost.' }
    ],
    research: [
      { actor: 'Analyst', title: 'Ask the question', c: ['litellm', 'guardrails'], text: 'An analyst submits a research brief. The gateway authenticates the agent\'s key and screens the request.', tech: 'virtual key with a research budget', value: 'Research spend is capped per team.' },
      { actor: 'Model', title: 'Plan the research', c: ['hybrid-router', 'runtimes'], text: 'The brief is classified as REASONING and sent to the most capable model, which breaks it into independent questions and sources.', tech: 'tier REASONING', value: 'The expensive model is used once, to plan.' },
      { actor: 'Agent', title: 'Fan out', c: ['kuberay'], text: 'The agent submits one task per question to the Ray cluster. Workers scale up to the configured ceiling.', tech: 'ray.init("ray://ray-cluster-head-svc.ray-system.svc.cluster.local:10001")\nkuberay_worker_max_replicas: 4', value: 'Twenty sources are read at once instead of one after another.' },
      { actor: 'Workers', title: 'Gather evidence', c: ['mcp', 'pgvector', 'openshell'], text: 'Each worker calls search and retrieval tools, queries internal knowledge in pgvector, and uses a small model to extract the relevant passages. With OpenShell, outbound hosts are an explicit allow-list.', tech: 'your MCP or search tools · optional egress policy per sandbox', value: 'Web and internal sources are combined under one access policy.' },
      { actor: 'Agent', title: 'Store what was found', c: ['runtimes', 'pgvector'], text: 'Passages are embedded on CPU and written to pgvector with their source, so later briefs can reuse them.', tech: 'POST /v1/embeddings · model bge-base-en', value: 'Each brief makes the next one faster.' },
      { actor: 'Model', title: 'Synthesise with citations', c: ['hybrid-router', 'langfuse'], text: 'A capable model writes the answer from the stored passages and cites each source. The full chain is traced.', tech: '', value: 'A brief that took hours arrives in minutes, with sources to check.' }
    ],
    support: [
      { actor: 'Customer', title: 'Send a message', c: ['edge', 'litellm'], text: 'A message arrives from your support channel. Your application calls the gateway with the support agent\'s key.', tech: 'https://litellm.<domain>/v1 · per-channel virtual key', value: 'Every channel is metered separately.' },
      { actor: 'Guardrail', title: 'Screen the input', c: ['guardrails'], text: 'Customer text is untrusted. The guard model screens it before the main model sees it; unsafe content is stopped at the gateway.', tech: 'content_safety · qwen3guard · fail-closed', value: 'Abuse and prompt injection attempts are filtered centrally.' },
      { actor: 'Agent', title: 'Recall the conversation', c: ['redis'], text: 'The agent loads this customer\'s open conversation and ticket state from Redis.', tech: 'redis://default:<pw>@redis-stack-server.redis.svc.cluster.local:6379', value: 'Customers do not have to repeat themselves.' },
      { actor: 'Store', title: 'Retrieve policy and past cases', c: ['pgvector', 'runtimes'], text: 'The question is embedded and matched against policies, product documents and resolved tickets in pgvector, then reranked.', tech: 'bge-base-en -> pgvector (agentdb) -> bge-reranker', value: 'Answers follow current policy, from data that stays in-house.' },
      { actor: 'Model', title: 'Draft the resolution', c: ['hybrid-router', 'vllm-sr'], text: 'A routine question is answered by a small model; a billing dispute or a multi-step case goes to a larger one. With the Semantic Router, topics can be sent to specialist models.', tech: '"model": "hybrid-router"   # or "vllm-sr/auto"', value: 'Most tickets are handled at the lowest cost per answer.' },
      { actor: 'Agent', title: 'Save and review', c: ['redis', 'pgvector', 'langfuse'], text: 'The turn is saved, a resolved case is added to long-term memory, and the exchange is traced for quality review.', tech: '', value: 'Handle time falls and every resolution is auditable.' }
    ],
    analyst: [
      { actor: 'Business user', title: 'Ask in plain language', c: ['litellm', 'keycloak'], text: 'A user asks a question such as "which regions missed target last quarter". The analyst agent calls the gateway with its team\'s key.', tech: 'per-team virtual key with a model allow-list and budget', value: 'Usage is attributable to a team for chargeback.' },
      { actor: 'Store', title: 'Find the right tables', c: ['pgvector', 'runtimes'], text: 'Schema descriptions and business definitions are stored as embeddings. The agent retrieves the tables and columns relevant to the question.', tech: 'bge-base-en -> pgvector (agentdb)', value: 'The model works from your definitions, not guesses.' },
      { actor: 'Model', title: 'Write the query', c: ['hybrid-router', 'runtimes'], text: 'The model writes SQL from the retrieved schema. Simple lookups stay on a small model; multi-join analysis is routed up a tier.', tech: 'qwen2-5-coder-14b · tool call: run_sql', value: 'Analysts stop writing routine queries.' },
      { actor: 'Tool', title: 'Run it against the data', c: ['mcp', 'platform'], text: 'A database tool or MCP server that you run in the cluster executes the query with its own read-only credentials. The model never holds the database password.', tech: 'namespace labelled istio.io/dataplane-mode=ambient · mTLS', value: 'Data access stays under existing database permissions.' },
      { actor: 'Sandbox', title: 'Analyse and chart', c: ['agent-sandbox', 'openshell'], text: 'Result sets go to a sandbox where generated Python aggregates and charts them. With OpenShell, the sandbox can reach only the hosts you allow.', tech: 'POST /execute {"command": "python3 analyse.py"}', value: 'Generated analysis code cannot touch production systems.' },
      { actor: 'Agent', title: 'Explain and log', c: ['redis', 'langfuse'], text: 'The agent returns the answer with the query it ran. Follow-up questions use the session in Redis, and the trace records what was asked and executed.', tech: '', value: 'Self-serve answers with a record for governance.' }
    ],
    itops: [
      { actor: 'Monitoring', title: 'An alert fires', c: ['obs'], text: 'Prometheus raises an alert, or an operator asks the agent to look at a service. The alert is the agent\'s task.', tech: 'Prometheus alert -> your agent webhook', value: 'Triage starts the moment the alert does.' },
      { actor: 'Gateway', title: 'Triage', c: ['litellm', 'hybrid-router'], text: 'The agent calls the gateway. A known alert pattern is handled by a small model; an unfamiliar one is routed to a reasoning tier.', tech: '"model": "hybrid-router"', value: 'Routine alerts are cheap to handle.' },
      { actor: 'Tools', title: 'Investigate', c: ['mcp', 'obs'], text: 'Tools you provide query metrics, logs and traces for the affected service and return the evidence to the model.', tech: 'Prometheus, Loki and Tempo in namespace monitoring', value: 'First-line diagnosis is done before anyone is paged.' },
      { actor: 'Agent', title: 'Recall similar incidents', c: ['redis', 'pgvector'], text: 'The agent keeps the investigation state in Redis and searches past incidents and runbooks for a match.', tech: '', value: 'Known problems get known fixes.' },
      { actor: 'Sandbox', title: 'Remediate under policy', c: ['openshell', 'agent-sandbox', 'kata'], text: 'A proposed remediation runs in a policy-restricted sandbox. Egress is default-deny, only the approved endpoints and methods are reachable, and credentials are injected by the supervisor.', tech: 'openshell sandbox create --provider genai-gateway --policy remediation.yaml', value: 'Automation can act without holding broad credentials.' },
      { actor: 'Operator', title: 'Record and escalate', c: ['langfuse'], text: 'Every step and action is traced. Anything outside policy is escalated to a person with the evidence attached.', tech: '', value: 'Mean time to resolution falls, with a full audit trail.' }
    ],
    private: [
      { actor: 'Platform team', title: 'Install inside the perimeter', c: ['installer', 'kubernetes'], text: 'The stack is installed on bare-metal Xeon servers in your own data centre. Installation needs to pull images and model weights, from the internet or an internal mirror; after that nothing needs to call out.', tech: './es_auto_installer.sh install agent-toolkit\nhttp_proxy / no_proxy in global_config.yaml', value: 'No cloud account or external service is part of the running system.' },
      { actor: 'Platform team', title: 'Serve local models only', c: ['runtimes', 'model-manager', 'nri'], text: 'Models are served on CPU from local storage. No external provider is registered in the gateway, so there is no route to one.', tech: 'llm_services_autodeploy_models: ["qwen2-5-coder-14b"]\n./model-manager deploy <name>', value: 'Prompts and answers cannot leave, by construction.' },
      { actor: 'User', title: 'Sign in locally', c: ['keycloak', 'edge'], text: 'People sign in through the local Keycloak, over TLS with your own certificate.', tech: 'gateway_tls_mode: "custom"', value: 'Identity stays under your control.' },
      { actor: 'Agent', title: 'Ask a question', c: ['litellm', 'guardrails'], text: 'The assistant calls the gateway. The key is checked and the prompt is screened by the local guard model.', tech: 'content_safety on qwen3guard, served in-cluster', value: 'Content policy is enforced without a third-party moderation service.' },
      { actor: 'Store', title: 'Answer from local knowledge', c: ['pgvector', 'redis'], text: 'Retrieval and session memory use the in-cluster stores, reachable only inside the mesh.', tech: 'ClusterIP services · NetworkPolicy · mTLS', value: 'Sensitive documents are usable by AI for the first time.' },
      { actor: 'Auditor', title: 'Audit locally', c: ['langfuse', 'obs', 'kata'], text: 'Traces, metrics and logs are stored in the cluster. Where code execution is needed, Kata microVMs add a hypervisor boundary.', tech: '', value: 'Evidence for compliance is produced by the platform itself.' }
    ],
    hybrid: [
      { actor: 'Platform team', title: 'Register every model', c: ['litellm', 'runtimes'], text: 'Local models served on Xeon and any GPU or cloud models are added to the gateway side by side.', tech: 'POST /model/new   # or the LiteLLM UI', value: 'One catalogue of models for the whole organisation.' },
      { actor: 'Platform team', title: 'Define the tiers', c: ['hybrid-router'], text: 'Each complexity tier is given its candidate models: small Xeon-served models for SIMPLE and MEDIUM, larger or external models for COMPLEX and REASONING.', tech: 'tier_candidates:\n  SIMPLE:    [llama-3-1-8b]\n  MEDIUM:    [llama-3-1-8b, qwen2-5-coder-14b]\n  COMPLEX:   [qwen3-coder-30b]\n  REASONING: [<gpu-or-cloud-model>]', value: 'Cost policy is a few lines of configuration.' },
      { actor: 'Agent', title: 'Call one model name', c: ['edge', 'litellm'], text: 'Every application calls `hybrid-router` with its own key. Nothing in the application says which model or hardware to use.', tech: '"model": "hybrid-router"', value: 'Teams adopt it without code changes.' },
      { actor: 'Router', title: 'Classify and pick', c: ['hybrid-router'], text: 'The prompt is scored and assigned a tier. Within the tier the bandit picks the candidate with the best measured time per token.', tech: 'classify() -> tier · Thompson sampling -> model', value: 'Routing improves on its own as traffic flows.' },
      { actor: 'Compute', title: 'Serve on the right hardware', c: ['ai-gateway', 'runtimes', 'nri'], text: 'A local choice goes through the AI gateway to a pinned model pod on Xeon. An external choice is forwarded by LiteLLM to that provider.', tech: 'local: ai-gateway -> EPP -> pod · external: provider API', value: 'Premium capacity is spent only where it changes the answer.' },
      { actor: 'Finance / ops', title: 'Measure the split', c: ['langfuse', 'obs'], text: 'Langfuse shows tokens, latency and cost per model, key and tier, so the saving is measured on your own traffic.', tech: '', value: 'The business case is backed by your own numbers.' }
    ]
  };
  solutions.forEach(s => { s.steps = solutionSteps[s.id]; });

  /* Learning path for an infrastructure engineer: bring the stack up and run it. */
  const learn = [
 {
  "n": 1,
  "name": "Plan",
  "line": "Decide what you are installing and get the machines ready.",
  "lessons": [
   {
    "id": "what",
    "title": "Know what you are installing",
    "time": "10 minutes of reading",
    "goal": "One command installs four layers in order. Know them before you start, because every later command names one of them.",
    "text": [
     "Toolkit Manager installs **infrastructure** (Kubernetes and storage), then **platform** (certificates, mesh, gateway, database, sign-in, observability, CPU pinning), then **inference** (model serving, the LiteLLM gateway, Langfuse), then the **agent-toolkit** layer (sandboxes, memory stores, guardrail, router).",
     "Installing `agent-toolkit` pulls in the three layers below it automatically. Each layer and each component can also be installed, validated or removed on its own."
    ],
    "table": {
     "head": [
      "Installed by default",
      "Switch"
     ],
     "rows": [
      [
       "LiteLLM gateway with virtual keys, Hybrid Router, Langfuse",
       "`auth_type: \"litellm_vkey\"`"
      ],
      [
       "Content-safety guardrail with the `qwen3guard` model",
       "`guardrails_enabled`"
      ],
      [
       "Default model `qwen2-5-coder-14b`",
       "`llm_services_autodeploy_models`"
      ],
      [
       "Redis Stack and pgvector",
       "`redis_stack_enabled`, `pgvector_enabled`"
      ],
      [
       "Agent Sandbox with warm pools",
       "`agent_sandbox_enabled`"
      ],
      [
       "Off until you switch them on: Kata microVMs, OpenShell, KubeRay, vLLM Semantic Router",
       "`kata_containers_enabled`, `openshell_enabled`, `kuberay_enabled`, `vllm_sr_enabled`"
      ]
     ]
    },
    "verify": [
     "You can name the four layers in order and say which one a given component belongs to."
    ],
    "links": [
     [
      "Architecture",
      "index.html#arch"
     ],
     [
      "All components",
      "components.html"
     ]
    ],
    "c": [
     "installer",
     "kubernetes",
     "platform"
    ],
    "src": [
     "tm:docs/getting-started/agent-toolkit.md",
     "tm:docs/reference/cli.md"
    ]
   },
   {
    "id": "size",
    "title": "Size the hardware",
    "time": "Planning",
    "goal": "Memory, not core count, decides which models you can serve. Size for the models first and the platform second.",
    "text": [
     "The default install serves two models on Xeon: the chat model `qwen2-5-coder-14b` and the small guard model `qwen3guard`. The Agent Toolkit guide asks for at least 128 GiB available to a model pod at tensor-parallel size 1 or 2, and 256 GiB at size 4 or above.",
     "Intel AMX is required for the CPU model pods by default (`require_amx: true`), which in practice means 4th Gen Intel Xeon or later."
    ],
    "table": {
     "head": [
      "What you run",
      "CPU cores",
      "RAM",
      "Disk"
     ],
     "rows": [
      [
       "Platform and observability only",
       "16",
       "32 GB",
       "200 GB"
      ],
      [
       "Inference with a 3B model",
       "32",
       "64 GB",
       "300 GB"
      ],
      [
       "Inference with an 8B model",
       "64",
       "128 GB",
       "400 GB"
      ],
      [
       "Agent Toolkit guide, minimum",
       "48",
       "see model memory above",
       "150 GB"
      ],
      [
       "Agent Toolkit guide, recommended",
       "96+",
       "see model memory above",
       "200 GB"
      ]
     ]
    },
    "notes": [
     "The two repositories give different minimums. The first three rows are from the Toolkit Manager prerequisites, the last two from the Agent Toolkit prerequisites. Plan from the model footprint table in the Xeon model configuration guide, which gives about 214 GiB for `qwen2-5-coder-14b` at TP=4."
    ],
    "verify": [
     "Every node that will serve a model has AMX and enough free memory for that model's pod.",
     "You have a disk budget for container images and model weights."
    ],
    "links": [
     [
      "Supported models and sizing",
      "components.html#models"
     ],
     [
      "CPU pinning",
      "components.html#nri"
     ]
    ],
    "c": [
     "models",
     "nri"
    ],
    "src": [
     "tm:docs/getting-started/prerequisites.md",
     "at:docs/prerequisites.md",
     "at:docs/xeon-model-configuration.md"
    ]
   },
   {
    "id": "nodes",
    "title": "Prepare the nodes",
    "time": "30 minutes per cluster",
    "goal": "Most failed installs trace back to a node that was not ready. Fix these before you run anything.",
    "text": [
     "Use Ubuntu 22.04 or 24.04 on x86_64 (Toolkit Manager also supports RHEL 8 and Rocky Linux 8). Log in as a non-root user with `sudo`; passwordless `sudo` is easiest. `git` and `curl` must already be installed.",
     "**Remove Docker from cluster nodes.** Kubespray uses containerd and deletes Docker and its data while installing, so the installer refuses a node that has a `docker.service` unit.",
     "For more than one node, set up key-based SSH from the installer host to every node, and make sure every node's clock is synchronised. The installer host must also reach the API server on port 6443."
    ],
    "cmd": [
     {
      "t": "Raise the inotify limits on every node",
      "c": "sudo tee /etc/sysctl.d/90-inotify.conf > /dev/null <<'EOF'\nfs.inotify.max_user_instances = 8192\nfs.inotify.max_user_watches   = 1048576\nEOF\nsudo sysctl --system"
     },
     {
      "t": "Multi-node: key-based SSH and time sync",
      "c": "ssh-keygen -t rsa -b 4096            # leave the passphrase empty\nssh-copy-id <user>@<node-ip>           # repeat for every node\nssh <user>@<node-ip> hostname          # must not ask for a password\ntimedatectl status | grep synchronized # on every node: yes"
     }
    ],
    "verify": [
     "`systemctl status docker` reports no such unit on every cluster node.",
     "`ssh <user>@<node> hostname` returns without a password prompt for every node.",
     "`timedatectl` shows the clock synchronised on every node."
    ],
    "wrong": [
     [
      "A node still has Docker",
      "Remove it, or use a different node. Its data in `/var/lib/docker` is deleted if the install proceeds."
     ],
     [
      "Clocks differ by more than 60 seconds",
      "Start `chrony` or `systemd-timesyncd`. Clock skew causes etcd and TLS failures that are hard to diagnose."
     ]
    ],
    "c": [
     "kubernetes"
    ],
    "src": [
     "tm:docs/getting-started/prerequisites.md",
     "at:docs/prerequisites.md"
    ]
   },
   {
    "id": "names",
    "title": "Plan names, certificates and credentials",
    "time": "Planning",
    "goal": "Every service gets its own host name under one base domain, all pointing at one gateway IP. Decide the domain and the certificate approach now.",
    "text": [
     "The default base domain is `inteltoolkits.ai` and the default TLS is a self-signed CA written to `env/<name>/logs/toolkit-manager-ca.crt`. That is enough for a first install.",
     "For production, use a registered domain with DNS records pointing at the gateway, and a wildcard or multi-SAN certificate from your CA that covers every service host name.",
     "Get a Hugging Face token if you will serve gated models such as Llama, Mistral or Gemma. The Keycloak and Grafana admin passwords are generated on first install; to choose them, set `keycloak_admin_password` and `observability_grafana_admin_password` before installing."
    ],
    "table": {
     "head": [
      "Host name",
      "Service"
     ],
     "rows": [
      [
       "`litellm.<domain>`",
       "GenAI gateway that agents call"
      ],
      [
       "`litellm-ui.<domain>/ui/`",
       "LiteLLM admin UI"
      ],
      [
       "`langfuse.<domain>`",
       "Trace UI"
      ],
      [
       "`keycloak.<domain>`",
       "Sign-in"
      ],
      [
       "`grafana.<domain>`",
       "Dashboards and logs"
      ],
      [
       "`headlamp.<domain>`",
       "Kubernetes web console"
      ]
     ]
    },
    "verify": [
     "You know the base domain you will use and who issues its certificate.",
     "You have a Hugging Face token if any gated model is on your list."
    ],
    "c": [
     "edge",
     "keycloak"
    ],
    "src": [
     "at:docs/prerequisites.md",
     "tm:docs/getting-started/quickstart.md",
     "tm:docs/getting-started/prerequisites.md"
    ]
   }
  ]
 },
 {
  "n": 2,
  "name": "Install",
  "line": "Four commands take a prepared machine to a running stack.",
  "lessons": [
   {
    "id": "configure",
    "title": "Get Toolkit Manager and prepare the machine",
    "time": "10 minutes",
    "goal": "Clone the installer and let it install the tools it needs. You do this once per installer machine.",
    "text": [
     "`configure` installs Python 3.11 or newer, `yq`, `kubectl` and `helm` with `sudo`. It lists the changes first and asks you to confirm. Run every later command from this folder.",
     "The script was formerly called `es_auto_installer.sh`, and the repository `enterprise-ai-solutions`. The old names still work, and the Agent Toolkit guides still use them."
    ],
    "cmd": [
     {
      "t": "On the installer machine",
      "c": "git clone https://github.com/intel/toolkit-manager.git\ncd toolkit-manager\n./toolkit_manager.sh configure      # answer y"
     }
    ],
    "verify": [
     "The run ends with `configure: done.`",
     "`kubectl version --client`, `helm version` and `yq --version` all answer."
    ],
    "wrong": [
     [
      "It stops on an unsupported operating system",
      "Install Python 3.11+, `yq`, `kubectl` and `helm` by hand, then skip `configure`."
     ],
     [
      "Downloads fail behind a proxy",
      "Export `http_proxy` and `https_proxy` in the shell for this step; the stack's own proxy settings are set in the next lessons."
     ]
    ],
    "c": [
     "installer"
    ],
    "src": [
     "tm:docs/reference/cli.md",
     "tm:docs/getting-started/quickstart.md"
    ]
   },
   {
    "id": "init",
    "title": "Create the environment",
    "time": "5 minutes",
    "goal": "An environment is one deployment's settings, kept in `env/<name>/`. Create it for the agent toolkit.",
    "text": [
     "`init agent-toolkit` clones the inference and Agent Toolkit repositories into `ext/` at pinned revisions and seeds the settings files. A file that already exists is never overwritten.",
     "The default environment name is `local`. Use `--env prod` (or any name) to keep several deployments apart; each has its own config, inventory and kubeconfig."
    ],
    "cmd": [
     {
      "t": "Create env/local/",
      "c": "./toolkit_manager.sh init agent-toolkit\nls env/local/"
     }
    ],
    "table": {
     "head": [
      "File in `env/<name>/`",
      "What it holds"
     ],
     "rows": [
      [
       "`global_config.yaml`",
       "Platform-wide settings: domain, proxy, storage, optional services"
      ],
      [
       "`config.inference.yaml`",
       "Inference layer: access mode, routers"
      ],
      [
       "`config.agent-toolkit.yaml`",
       "Agent layer: memory, sandbox, guardrail, default model"
      ],
      [
       "`nodes.yaml`",
       "The machines to install on; leave as it is for one node"
      ],
      [
       "`models.yaml`",
       "Your model catalog"
      ],
      [
       "`logs/`",
       "One log per run, plus the self-signed CA certificate"
      ]
     ]
    },
    "verify": [
     "The run ends with `init: done.` and names the next command.",
     "`env/local/config.agent-toolkit.yaml` exists."
    ],
    "c": [
     "installer"
    ],
    "src": [
     "tm:docs/reference/cli.md",
     "tm:docs/getting-started/agent-toolkit.md"
    ]
   },
   {
    "id": "config",
    "title": "Set your configuration",
    "time": "15 to 30 minutes",
    "goal": "The defaults install a working single-node stack. Change only what your site needs: domain, proxy, nodes and storage.",
    "text": [
     "For a single node nothing has to change. For several nodes, list them in `nodes.yaml` and switch storage away from `local-path`, which only works on one node.",
     "Behind a corporate proxy, `no_proxy` must cover the cluster's service and pod ranges and your node subnet, otherwise in-cluster calls are sent to the proxy and fail."
    ],
    "cmd": [
     {
      "t": "env/local/global_config.yaml",
      "c": "base_domain_name: \"inteltoolkits.ai\"     # your domain\n\n# Behind a proxy:\nhttp_proxy:  \"http://proxy.example.com:8080\"\nhttps_proxy: \"http://proxy.example.com:8080\"\nno_proxy: \"localhost,127.0.0.1,.svc,.cluster.local,.monitoring,10.233.0.0/18,10.233.64.0/18,<node-subnet>\"\n\n# More than one node:\nstorage_backend: nfs                      # or ceph, or netapp-trident"
     },
     {
      "t": "env/local/nodes.yaml, for more than one node",
      "c": "nodes_control_plane:          # 1 for a basic cluster, 3 for high availability\n  - ip: 10.0.1.10\n    hostname: master1\nnodes_workers:\n  - ip: 10.0.1.20\n    hostname: worker1\nnodes_ssh_user: \"ubuntu\"\nnodes_ssh_key: \"/home/ubuntu/.ssh/cluster_key\"   # chmod 600"
     },
     {
      "t": "Gated models",
      "c": "export HF_TOKEN=hf_...        # before install, and before deploying a gated model"
     }
    ],
    "verify": [
     "Host names in `nodes.yaml` are lower case.",
     "`no_proxy` includes `.svc`, `.cluster.local` and your node subnet if a proxy is set."
    ],
    "wrong": [
     [
      "You want to install onto a cluster you already run",
      "Set `existing_kubernetes: \"/absolute/path/to/kubeconfig\"` in `global_config.yaml`. Kubespray is then skipped."
     ]
    ],
    "links": [
     [
      "Settings files and switches",
      "deploy.html"
     ],
     [
      "Kubernetes and storage",
      "components.html#kubernetes"
     ]
    ],
    "c": [
     "kubernetes",
     "platform"
    ],
    "src": [
     "tm:docs/getting-started/quickstart.md",
     "tm:docs/deployment/multi-node.md",
     "at:docs/running-behind-proxy.md"
    ]
   },
   {
    "id": "install",
    "title": "Run the install",
    "time": "Up to an hour, plus model downloads",
    "goal": "One command checks the nodes, builds the cluster and installs all four layers.",
    "text": [
     "The installer first checks every node and stops once with a list of anything that failed, naming the node and the fix. It then prints its plan, builds Kubernetes with Kubespray, and installs infrastructure, platform, inference and the agent layer in order. It does not ask for confirmation.",
     "Running `install` again is safe: it brings the deployment back in line with your configuration and leaves what is already installed as it is. That is also how you recover from a failed run."
    ],
    "cmd": [
     {
      "t": "Install everything up to the agent layer",
      "c": "./toolkit_manager.sh install agent-toolkit\n\n# Watch a run that is in progress, from a second terminal:\ntail -f \"$(ls -t env/local/logs/install-*.log | head -1)\""
     }
    ],
    "verify": [
     "The run ends with an `INSTALLATION COMPLETE` banner that names its log file."
    ],
    "wrong": [
     [
      "It stops before Kubespray with node checks `N1` to `N19`",
      "Each line names the node and the fix. Fix them and run `install` again."
     ],
     [
      "`N8`: no HTTPS to github.com or registry.k8s.io",
      "No internet from the node, or the proxy is not set in `global_config.yaml`."
     ],
     [
      "Pods in `ImagePullBackOff`",
      "The nodes cannot download images: proxy settings, or a registry rate limit."
     ],
     [
      "An earlier install stopped during `kubeadm`",
      "Reset and retry: `./toolkit_manager.sh teardown kubernetes`, then `install agent-toolkit` again."
     ]
    ],
    "links": [
     [
      "Walk the install flow",
      "flows.html#install"
     ]
    ],
    "c": [
     "installer",
     "validate",
     "kubernetes"
    ],
    "src": [
     "tm:docs/reference/cli.md",
     "tm:docs/faq-and-troubleshooting/troubleshooting.md",
     "at:docs/validate-stack.md"
    ]
   }
  ]
 },
 {
  "n": 3,
  "name": "Verify and hand over",
  "line": "Prove it works, then give people a way in.",
  "lessons": [
   {
    "id": "health",
    "title": "Check cluster health",
    "time": "10 minutes",
    "goal": "Three checks, from quickest to most thorough. None of them changes anything.",
    "text": [
     "`status --health` gives a green or red verdict and an exit code. `validate` runs every enabled component's own checks and stops at the first failure with the reason. Components that are switched off are skipped, not reported as failures."
    ],
    "cmd": [
     {
      "t": "From the toolkit-manager folder",
      "c": "export KUBECONFIG=$(pwd)/env/local/kubeconfig.yaml\nkubectl get nodes                               # every node Ready\n./toolkit_manager.sh status --health            # green or red; exit code 0 or 1\n./toolkit_manager.sh status                     # pods, Helm releases, service URLs\n./toolkit_manager.sh validate agent-toolkit     # every enabled component's checks"
     }
    ],
    "verify": [
     "`status --health` prints green.",
     "`validate agent-toolkit` ends with `failed=0` in the recap."
    ],
    "wrong": [
     [
      "`kubectl`: connection to localhost:8080 refused",
      "`KUBECONFIG` is not set in this shell."
     ],
     [
      "Validation fails on a model",
      "Large models take 5 to 15 minutes to load. Check `kubectl get llminferenceservices,inferenceservices -n llm-inference`, then validate again."
     ]
    ],
    "c": [
     "validate"
    ],
    "src": [
     "tm:docs/faq-and-troubleshooting/troubleshooting.md",
     "at:docs/validate-stack.md"
    ]
   },
   {
    "id": "first-request",
    "title": "Send the first request",
    "time": "5 minutes",
    "goal": "Call the gateway the way an agent will, to prove the whole path works end to end.",
    "text": [
     "The domain is usually not in your DNS yet, so these commands use `--resolve` to send the request to the gateway IP while keeping the right host name, and `--cacert` to check the self-signed certificate."
    ],
    "cmd": [
     {
      "t": "List the models, then ask one a question",
      "c": "export KUBECONFIG=$(pwd)/env/local/kubeconfig.yaml\nGATEWAY_IP=$(kubectl get svc -n envoy-gateway-system \\\n  -l gateway.envoyproxy.io/owning-gateway-name=eg-gateway \\\n  -o jsonpath='{.items[0].status.loadBalancer.ingress[0].ip}')\nDOMAIN=$(yq '.base_domain_name' env/local/global_config.yaml)\nCA=$(pwd)/env/local/logs/toolkit-manager-ca.crt\nMK=$(kubectl get secret litellm-master-key -n litellm -o jsonpath='{.data.master_key}' | base64 -d)\n\ncurl -s --cacert \"$CA\" --noproxy '*' --resolve \"litellm.$DOMAIN:443:$GATEWAY_IP\" \\\n  https://litellm.$DOMAIN/v1/models -H \"Authorization: Bearer $MK\"\n\ncurl -s --cacert \"$CA\" --noproxy '*' --resolve \"litellm.$DOMAIN:443:$GATEWAY_IP\" \\\n  https://litellm.$DOMAIN/v1/chat/completions \\\n  -H \"Authorization: Bearer $MK\" -H \"Content-Type: application/json\" \\\n  -d '{\"model\":\"hybrid-router\",\"messages\":[{\"role\":\"user\",\"content\":\"Hello!\"}],\"max_tokens\":64}'"
     }
    ],
    "verify": [
     "The model list includes `qwen2-5-coder-14b` and `hybrid-router`.",
     "The chat request returns a completion."
    ],
    "wrong": [
     [
      "`401` Authentication Error",
      "Wrong, expired or revoked key."
     ],
     [
      "`404` No matching route found",
      "The `model` field is not a deployed model's name. `./model-manager list --deployed` shows them."
     ],
     [
      "`curl` exits with code 60",
      "Certificate problem: pass `--cacert env/local/logs/toolkit-manager-ca.crt`."
     ]
    ],
    "notes": [
     "The master key is LiteLLM's admin key. Use it to create virtual keys; never hand it to an application."
    ],
    "links": [
     [
      "Follow this request through the stack",
      "flows.html#request"
     ]
    ],
    "c": [
     "litellm",
     "hybrid-router",
     "edge"
    ],
    "src": [
     "tm:docs/getting-started/agent-toolkit.md",
     "tm:docs/getting-started/deploy-models.md"
    ]
   },
   {
    "id": "access",
    "title": "Open the web consoles",
    "time": "15 minutes",
    "goal": "Make the service names resolve, trust the certificate, and sign in to each console once.",
    "text": [
     "Unless your DNS already resolves the names, add them to `/etc/hosts` on each machine that needs access. Every host must be listed; wildcards do not work there.",
     "With the default self-signed TLS, copy the CA certificate from the deploy node and trust it once on each machine that opens the consoles."
    ],
    "cmd": [
     {
      "t": "Print the /etc/hosts line for client machines",
      "c": "echo \"$GATEWAY_IP  $DOMAIN litellm.$DOMAIN litellm-ui.$DOMAIN langfuse.$DOMAIN keycloak.$DOMAIN grafana.$DOMAIN headlamp.$DOMAIN\""
     },
     {
      "t": "Copy the CA certificate to your machine, then import it into the trust store",
      "c": "scp <user>@<deploy-node>:<toolkit-manager-folder>/env/local/logs/toolkit-manager-ca.crt ."
     },
     {
      "t": "First passwords",
      "c": "# Grafana local admin (user: admin)\nkubectl -n monitoring get secret grafana-admin-credentials -o jsonpath='{.data.password}' | base64 -d; echo\n\n# Keycloak platform realm, first user platform-admin (temporary; changed at first login)\nkubectl -n keycloak get secret platform-bootstrap-admin -o jsonpath='{.data.value}' | base64 -d; echo"
     }
    ],
    "verify": [
     "`https://grafana.<domain>/` shows the Grafana login form without a certificate warning.",
     "`https://litellm-ui.<domain>/ui/` opens after signing in with Keycloak."
    ],
    "wrong": [
     [
      "The page does not load",
      "The host name does not resolve to the gateway IP. Add every host to `/etc/hosts`."
     ],
     [
      "It loads on the node but not from your laptop",
      "The browser sends the request to the corporate proxy. Add the domain to the proxy bypass list."
     ],
     [
      "The LiteLLM UI redirects to `http://` and fails",
      "The trailing slash is required: `https://litellm-ui.<domain>/ui/`."
     ],
     [
      "`403` at Headlamp or the LiteLLM UI",
      "The user is in neither `platform-admins` nor `platform-viewers`."
     ]
    ],
    "c": [
     "keycloak",
     "obs",
     "langfuse",
     "edge"
    ],
    "src": [
     "tm:docs/getting-started/quickstart.md",
     "tm:docs/configuration/observability.md",
     "tm:docs/faq-and-troubleshooting/troubleshooting.md"
    ]
   },
   {
    "id": "keys",
    "title": "Issue keys to teams",
    "time": "10 minutes per team",
    "goal": "Give each team or agent its own virtual key with a model list, a budget and an expiry, so usage is attributable and revocable.",
    "text": [
     "The key management API is not on the public `litellm.<domain>` address, so reach LiteLLM through a port-forward. Keys can also be managed in the LiteLLM admin UI."
    ],
    "cmd": [
     {
      "t": "Create, list and revoke a virtual key",
      "c": "kubectl port-forward -n litellm svc/litellm 4000:4000 &\n\n# Create: model allow-list, budget cap, expiry\ncurl -s http://localhost:4000/key/generate \\\n  -H \"Authorization: Bearer $MK\" -H \"Content-Type: application/json\" \\\n  -d '{\"models\":[\"qwen2-5-coder-14b\",\"hybrid-router\"],\"key_alias\":\"team-a\",\"max_budget\":5,\"duration\":\"24h\"}' | jq -r '.key'\n\n# List: alias, allow-list, budget, spend to date\ncurl -s \"http://localhost:4000/key/list?return_full_object=true\" -H \"Authorization: Bearer $MK\"\n\n# Revoke\ncurl -s http://localhost:4000/key/delete \\\n  -H \"Authorization: Bearer $MK\" -H \"Content-Type: application/json\" \\\n  -d '{\"keys\":[\"sk-...\"]}'"
     }
    ],
    "verify": [
     "A chat request with the new key succeeds for an allowed model.",
     "The same key is rejected with `401` for a model outside its list, and after it is revoked."
    ],
    "links": [
     [
      "What developers point their framework at",
      "solutions.html"
     ]
    ],
    "c": [
     "litellm",
     "keycloak"
    ],
    "src": [
     "tm:docs/deployment/install-platform.md"
    ]
   }
  ]
 },
 {
  "n": 4,
  "name": "Operate",
  "line": "Day two: keep it healthy, change it safely, grow it and recover it.",
  "lessons": [
   {
    "id": "routine",
    "title": "Run a daily health routine",
    "time": "5 minutes a day",
    "goal": "One command gives a scriptable verdict. Know where the logs, dashboards and traces are before you need them.",
    "text": [
     "`status --health` is red when a node is not `Ready`, or a pod is crash-looping, cannot pull its image or cannot be scheduled. It exits 0 for green and 1 for red, so a scheduler or monitoring job can call it.",
     "Cluster-side logs are in Loki and metrics in Prometheus, both browsable from Grafana. Model calls, tokens and latency per request are in Langfuse. Every installer run writes a log under `env/<name>/logs/`; the 30 newest are kept."
    ],
    "cmd": [
     {
      "t": "Daily check and where to look",
      "c": "./toolkit_manager.sh status --health --env local && echo healthy\n\nls -t env/local/logs/*.log | head -3                 # recent installer runs\nkubectl get pods -A | grep -vE 'Running|Completed'   # anything not healthy"
     }
    ],
    "verify": [
     "The health command exits 0.",
     "You can open Grafana and Langfuse and find today's data."
    ],
    "wrong": [
     [
      "Grafana does not open through the gateway",
      "Port-forward it: `kubectl -n monitoring port-forward svc/kube-prometheus-stack-grafana 3000:80`, then open `http://localhost:3000/` and sign in as the local admin."
     ]
    ],
    "c": [
     "obs",
     "langfuse",
     "validate"
    ],
    "src": [
     "tm:docs/reference/cli.md",
     "tm:docs/faq-and-troubleshooting/troubleshooting.md",
     "tm:docs/configuration/observability.md"
    ]
   },
   {
    "id": "models",
    "title": "Add, remove and scale models",
    "time": "Minutes per model, plus the download",
    "goal": "Models are managed with `model-manager`, without re-running the installer.",
    "text": [
     "`deploy` downloads the weights, sizes the pod, pins it to cores and registers it with the gateway. `undeploy` stops serving but keeps the weights on the volume, so a later deploy is quick.",
     "With more than one environment, set `TKM_ENV=<name>` so `model-manager` knows which one to use."
    ],
    "cmd": [
     {
      "t": "Model operations",
      "c": "./model-manager list                              # catalog and what is deployed\n./model-manager deploy qwen3-coder-30b --wait     # add a model from the catalog\n./model-manager deploy --hfid <org>/<model>       # a Hugging Face model not in the catalog\n./model-manager undeploy qwen3-coder-30b --wait   # remove; weights stay on the volume\n./model-manager cpu-collisions-check              # models sharing cores\n\n# Fixed replica count\nkubectl patch llminferenceservice <name> -n llm-inference -p '{\"spec\":{\"replicas\":2}}' --type=merge\n\n# Serving logs\nkubectl logs -n llm-inference -l app.kubernetes.io/name=<name> -f"
     }
    ],
    "verify": [
     "`./model-manager list --deployed` shows the model as ready.",
     "The model name appears in `/v1/models` at the gateway."
    ],
    "wrong": [
     [
      "The model pod stays `Pending`",
      "Not enough free CPU or memory on any node: `kubectl describe pod -n llm-inference -l app.kubernetes.io/name=<name>`."
     ],
     [
      "A gated model fails to download",
      "Export `HF_TOKEN` and deploy again."
     ]
    ],
    "links": [
     [
      "Supported models",
      "components.html#models"
     ]
    ],
    "c": [
     "model-manager",
     "models",
     "runtimes",
     "nri"
    ],
    "src": [
     "tm:docs/reference/cli.md",
     "tm:docs/getting-started/deploy-models.md"
    ]
   },
   {
    "id": "change",
    "title": "Change settings and turn features on",
    "time": "Minutes to an hour per change",
    "goal": "The settings files are the source of truth. Edit a switch, then run `install` again.",
    "text": [
     "Re-running `install agent-toolkit` applies configuration changes and leaves everything else as it is. To touch one component only, name it as the target; `--only` stops its dependencies being re-run.",
     "Keep `env/<name>/` under version control or in a backup. It holds every setting, the node list and the kubeconfig, and teardown does not delete it."
    ],
    "cmd": [
     {
      "t": "Example: switch on Kata microVM sandboxes and KubeRay",
      "c": "# env/local/global_config.yaml\nkata_containers_enabled: true\n\n# env/local/config.agent-toolkit.yaml\nkuberay_enabled: true\n\n./toolkit_manager.sh install agent-toolkit --env local\n./toolkit_manager.sh validate agent-toolkit --env local\n\n# One component on its own:\n./toolkit_manager.sh install litellm --only --env local"
     }
    ],
    "verify": [
     "`validate` passes for the layer you changed.",
     "`./toolkit_manager.sh status` lists the new component."
    ],
    "wrong": [
     [
      "Grafana sign-in settings did not change after `install`",
      "On Kubernetes, Grafana takes them on a fresh install only: `teardown observability`, then `install observability`."
     ]
    ],
    "links": [
     [
      "Every switch and its file",
      "deploy.html"
     ]
    ],
    "c": [
     "installer",
     "kata",
     "kuberay"
    ],
    "src": [
     "tm:docs/getting-started/agent-toolkit.md",
     "tm:docs/reference/cli.md",
     "tm:docs/configuration/observability.md"
    ]
   },
   {
    "id": "scale",
    "title": "Add or remove worker nodes",
    "time": "About 30 minutes per node",
    "goal": "Grow or shrink the cluster by editing `nodes.yaml`. The installer works out what changed by comparing it with the live cluster.",
    "text": [
     "New nodes join with a taint that is removed only after the last step, so nothing is scheduled on a half-configured node. Before a removal, a simulation checks that the remaining nodes can take the work; no flag skips it.",
     "Kubernetes does not move running pods onto a new node. To use the new capacity, deploy new models, or undeploy and redeploy an existing one; `--node <name>` pins a model to a node."
    ],
    "cmd": [
     {
      "t": "Add a worker: edit nodes.yaml, preview, apply",
      "c": "# env/local/nodes.yaml\nnodes_workers:\n  - ip: 10.0.0.22\n    hostname: worker3        # lower case\n\n./toolkit_manager.sh add-node --dry-run --env local\n./toolkit_manager.sh add-node --env local             # answer y\n\n# Remove: delete the entry from nodes_workers, then\n./toolkit_manager.sh remove-node --dry-run --env local\n./toolkit_manager.sh remove-node --env local\n./toolkit_manager.sh remove-node --node-lost --env local   # the node is already dead"
     }
    ],
    "verify": [
     "`add-node` ends with `Added and Ready: <node>` and the node is `Ready` in `kubectl get nodes`.",
     "After a removal, `status --health` is green."
    ],
    "wrong": [
     [
      "A step fails part-way",
      "Neither action rolls back. Re-run the same command; it resumes."
     ],
     [
      "You need another control-plane node",
      "Not supported by `add-node`. It needs a full cluster run with the new host at the end of `nodes_control_plane`."
     ],
     [
      "The cluster is one you brought yourself",
      "`add-node` and `remove-node` refuse; scale it with your own tooling."
     ]
    ],
    "c": [
     "kubernetes",
     "nri"
    ],
    "src": [
     "tm:docs/deployment/node-scaling.md",
     "tm:docs/reference/cli.md"
    ]
   },
   {
    "id": "backup",
    "title": "Back up and restore",
    "time": "Set up once; minutes per backup",
    "goal": "Know exactly what the built-in backup covers, and protect the rest yourself.",
    "text": [
     "Backup and restore run through `run_backup.sh` with Velero, one layer at a time. It needs `velero_enabled: true`, snapshot-capable storage (`nfs` or `ceph`), and a backup profile shipped by the layer.",
     "**Check coverage before you rely on it.** In the repository snapshot read for this site, the Toolkit Manager guide says its own layers ship no backup profile, and the Agent Toolkit and inference repositories contain none either. Run `./run_backup.sh list agent-toolkit` on your release to see whether the layer is covered.",
     "Whatever the answer, keep a copy of `env/<name>/` off the machine. With it you can rebuild the stack with one `install`; model weights are downloaded again."
    ],
    "cmd": [
     {
      "t": "Turn Velero on, then back up a layer that ships a profile",
      "c": "# env/local/global_config.yaml\nvelero_enabled: true\nstorage_backend: nfs            # or ceph\n\n./toolkit_manager.sh install platform --env local\n\n./run_backup.sh list    <layer> --env local    # marks the backup restore would pick\n./run_backup.sh backup  <layer> --env local\n./run_backup.sh restore <layer> --env local    # deletes data first; always asks\n./toolkit_manager.sh validate <layer> --env local\n\n# Always: keep the settings safe\ntar czf env-local-$(date +%F).tgz env/local --exclude=env/local/logs"
     }
    ],
    "verify": [
     "`./run_backup.sh list <layer>` shows a Completed backup.",
     "A copy of `env/<name>/` exists somewhere other than the installer machine."
    ],
    "wrong": [
     [
      "Backup is refused because the checkout version differs from the installed one",
      "Take the backup before moving the checkout to a new release."
     ],
     [
      "After a restore, a service cannot reach its database",
      "Restart that service's pod; a replayed PostgreSQL volume can leave stale connections."
     ]
    ],
    "notes": [
     "`restore` deletes the Helm releases and volumes the profile lists before replaying the backup, and replaces unlabelled objects in the profile's namespaces."
    ],
    "c": [
     "platform",
     "redis",
     "pgvector"
    ],
    "src": [
     "tm:docs/deployment/upgrade.md",
     "tm:docs/reference/cli.md",
     "tm:docs/configuration/configuration.md"
    ]
   },
   {
    "id": "upgrade",
    "title": "Upgrade to a new release",
    "time": "Plan a maintenance window",
    "goal": "There is no upgrade command. Installing a newer release over a deployed layer is the upgrade, one layer at a time, bottom up.",
    "text": [
     "Before anything changes, `install` prints each layer's run class (`fresh`, `reinstall`, `resume`, `upgrade`, `downgrade`, `conflict`) and the verdict of each upgrade check. Read those lines before you let it continue.",
     "For the platform, inference and agent layers a `blocking` verdict is advisory: it warns and goes ahead. Only a layer that declares upgrade support, today the Chatbot Toolkit, is refused. That makes reading the check lines your job.",
     "There is no automatic rollback. A failed layer is recovered by tearing it down, reinstalling the previous release and restoring its data."
    ],
    "cmd": [
     {
      "t": "Upgrade, one layer at a time",
      "c": "# 1. Back up while the old release is still checked out (see the previous lesson)\n\n# 2. Move the checkout to the new release, then move ext/ to the revisions it pins\ngit fetch --tags && git checkout <new-release>\n./toolkit_manager.sh init agent-toolkit --env local --upgrade\n\n# 3. Install bottom up; read the check lines each time\n./toolkit_manager.sh install platform      --env local\n./toolkit_manager.sh install inference     --env local\n./toolkit_manager.sh install agent-toolkit --env local\n\n# 4. Check\n./toolkit_manager.sh validate agent-toolkit --env local\nls env/local/reports/                      # one upgrade report per layer"
     }
    ],
    "verify": [
     "Each layer prints `upgrade (<old> -> <new>)` and finishes.",
     "`validate agent-toolkit` ends with `failed=0`.",
     "An upgrade report exists for each layer under `env/<name>/reports/`."
    ],
    "wrong": [
     [
      "A component failed mid-upgrade",
      "Fix the cause and run the same `install` again; the run class becomes `resume`."
     ],
     [
      "`init --upgrade` refuses",
      "A repository under `ext/` has uncommitted changes. Commit or discard them."
     ],
     [
      "You must go back",
      "`teardown <layer> --force`, check out the previous release, `init <layer> --upgrade`, `install <layer>`, then restore the data."
     ]
    ],
    "notes": [
     "`init --upgrade` never rewrites your config files. It reports what changed upstream so you can copy what you need."
    ],
    "c": [
     "installer"
    ],
    "src": [
     "tm:docs/deployment/upgrade.md",
     "tm:docs/reference/cli.md"
    ]
   },
   {
    "id": "troubleshoot",
    "title": "Troubleshoot methodically",
    "time": "As needed",
    "goal": "Check health, find the log, read the last lines, fix, and run the same command again.",
    "text": [
     "A failed run prints the name of its log. For more detail, run again with `TKM_LOG_LEVEL=debug`. Re-running `install` after a fix is safe."
    ],
    "cmd": [
     {
      "t": "Find the error",
      "c": "export KUBECONFIG=$(pwd)/env/local/kubeconfig.yaml\n./toolkit_manager.sh status --health --env local\n./toolkit_manager.sh validate agent-toolkit --env local\n\ntail -50 \"$(ls -t env/local/logs/install-*.log | head -1)\"\nTKM_LOG_LEVEL=debug ./toolkit_manager.sh install agent-toolkit --env local\n\nkubectl get pods -A | grep -vE 'Running|Completed'\nkubectl describe pod -n <namespace> <pod>"
     }
    ],
    "table": {
     "head": [
      "Symptom",
      "Likely cause and fix"
     ],
     "rows": [
      [
       "Pods in `ImagePullBackOff`",
       "Nodes cannot download images: proxy settings or a registry rate limit"
      ],
      [
       "A layer is missing after `teardown`, or teardown finds nothing",
       "Environments are separate: use the same `--env` for install and teardown"
      ],
      [
       "`401` at the gateway",
       "Wrong, expired or revoked virtual key"
      ],
      [
       "`404` No matching route found",
       "The `model` field is not a deployed model's name"
      ],
      [
       "Model pod `Pending`",
       "Not enough free CPU or memory on any node"
      ],
      [
       "Sign-in button ends in \"Failed to get token from provider\"",
       "Grafana cannot reach Keycloak: rejected credentials, or `no_proxy` does not cover `.svc` and `.cluster.local`"
      ],
      [
       "File watchers fail with `too many open files`",
       "Raise the inotify limits on every node (see Prepare the nodes)"
      ]
     ]
    },
    "verify": [
     "The same command that failed now completes.",
     "`status --health` is green."
    ],
    "notes": [
     "When you report a problem, include the command, its log file, the output of `status` and the failing `validate` check. Remove passwords, keys and tokens first."
    ],
    "c": [
     "validate",
     "obs"
    ],
    "src": [
     "tm:docs/faq-and-troubleshooting/troubleshooting.md",
     "at:docs/validate-stack.md"
    ]
   },
   {
    "id": "teardown",
    "title": "Remove or rebuild",
    "time": "Minutes to remove, an install to rebuild",
    "goal": "Remove one layer, or the whole cluster, in reverse order. Your settings stay, so a rebuild is one command.",
    "text": [
     "Teardown removes what is running and keeps the files in `env/<name>/`. A target takes everything that depends on it along; `--only` removes just the target. It asks first; `--force` answers yes where there is no terminal.",
     "The Kubernetes cluster is destroyed only when you target `infrastructure` or `kubernetes`. That destroys all workloads, data and secrets and cannot be undone. A cluster you brought yourself is never destroyed."
    ],
    "cmd": [
     {
      "t": "Remove, then rebuild",
      "c": "./toolkit_manager.sh teardown agent-toolkit --env local     # agent layer only\n./toolkit_manager.sh teardown infrastructure --env local    # the cluster and everything on it\n\n# Rebuild from the settings you kept\n./toolkit_manager.sh install agent-toolkit --env local"
     }
    ],
    "verify": [
     "After a full teardown, `status` says nothing is installed and `env/<name>/kubeconfig.yaml` is gone.",
     "After the rebuild, the checks from Check cluster health pass again."
    ],
    "wrong": [
     [
      "A teardown failed part-way",
      "Run it again. A half-finished teardown makes the next install of that layer a `conflict`."
     ],
     [
      "Ceph disks are not reused on reinstall",
      "Teardown keeps the disk data unless `rook_ceph_teardown_wipe_devices: true` is set; wipe the former disks first."
     ]
    ],
    "c": [
     "installer",
     "kubernetes"
    ],
    "src": [
     "tm:docs/reference/cli.md",
     "at:docs/decommission-and-redeploy.md",
     "tm:docs/getting-started/prerequisites.md"
    ]
   }
  ]
 },
 {
  "n": 5,
  "name": "Build an agent",
  "line": "Day three: use the stack. Build a small deep research agent, end to end.",
  "lessons": [
   {
    "id": "agent-design",
    "title": "What you will build",
    "time": "10 minutes of reading",
    "goal": "A deep research agent in one Python file. It takes a question and a list of sources, and returns a brief with citations. Each stage uses one part of the toolkit.",
    "text": [
     "The agent never talks to a model server directly. Every model call goes to the LiteLLM gateway with a virtual key, which means the guardrail screens it, the Hybrid Router picks the model and Langfuse records it, with no code in the agent for any of that.",
     "Pages from the web are untrusted input, so the agent reads them inside an Agent Sandbox and only the extracted text comes back."
    ],
    "diagram": {
     "title": "How the agent uses the stack",
     "in": "Question + source URLs",
     "steps": [
      { "name": "Plan", "does": "Split the question into sub-questions", "uses": ["LiteLLM gateway (chat)"] },
      { "name": "Gather", "does": "Fetch each source, extract its text", "uses": ["Agent Sandbox"] },
      { "name": "Remember", "does": "Embed the passages and store them", "uses": ["LiteLLM gateway (embeddings)", "pgvector"] },
      { "name": "Synthesise", "does": "Answer from the closest passages, write the brief", "uses": ["pgvector", "LiteLLM gateway (chat)"] }
     ],
     "out": "Brief with numbered citations",
     "bandLabel": "Behind every gateway call, with no code in the agent",
     "band": ["Virtual key check", "Guardrail", "Hybrid Router", "Model server (CPU or GPU)"],
     "bandSide": "Traced in Langfuse · spend tracked per key",
     "caption": "The agent file runs the four stages in order. Blue boxes are the agent's own code; the boxes under them are the toolkit services each stage calls."
    },
    "table": {
     "head": [
      "Stage",
      "What the agent does",
      "Toolkit component it uses"
     ],
     "rows": [
      [
       "Plan",
       "Breaks the question into sub-questions",
       "LiteLLM gateway, Hybrid Router, guardrail"
      ],
      [
       "Gather",
       "Fetches each source and extracts its text",
       "Agent Sandbox (warm pool `python-pool`)"
      ],
      [
       "Remember",
       "Embeds the passages and stores them",
       "`bge-base-en` embedding model, PostgreSQL + pgvector"
      ],
      [
       "Synthesise",
       "Answers each sub-question from the closest passages, then writes the brief",
       "pgvector, LiteLLM gateway, Hybrid Router"
      ],
      [
       "Observe",
       "Nothing: tracing is automatic",
       "Langfuse, LiteLLM spend tracking"
      ]
     ]
    },
    "verify": [
     "You can say which toolkit component each stage relies on."
    ],
    "notes": [
     "The toolkit has no built-in web search. This agent is given its source URLs; a search tool is something you bring, for example through MCP."
    ],
    "links": [
     [
      "The deep research solution",
      "solutions.html#research"
     ],
     [
      "Download research_agent.py",
      "examples/research_agent.py"
     ]
    ],
    "c": [
     "litellm",
     "hybrid-router",
     "agent-sandbox",
     "pgvector",
     "langfuse"
    ],
    "src": [
     "at:README.md",
     "at:docs/backend-connection-reference.md"
    ]
   },
   {
    "id": "agent-qwen",
    "title": "Bring up a Qwen model on Xeon",
    "time": "10 minutes, plus the model download",
    "goal": "Serve a second chat model, `qwen3-4b`, on Xeon cores and call it through the gateway. This is the same bring-up you would do for any catalog model the agent needs.",
    "text": [
     "The install already serves `qwen2-5-coder-14b`. This step adds a small Qwen model next to it as a worked example: `qwen3-4b` is the catalog name for `Qwen/Qwen3-4B-Instruct-2507`, an open model that needs no Hugging Face token.",
     "One `deploy` command does the whole bring-up: it downloads the weights to the `model-store` volume, sizes the serving pod, pins it to Xeon cores, starts vLLM and registers the model with the gateway. No GPU is involved and you write no Kubernetes YAML.",
     "The catalog entry sets `cpu: auto`. Under the default CPU pinning policy that means the free physical cores of one NUMA node, so check there are free cores before you deploy. `--dry-run` prints the manifest, including the core count it resolved to, without changing anything."
    ],
    "table": {
     "head": ["Catalog field", "Value for qwen3-4b", "What it means on Xeon"],
     "rows": [
      ["`model_id`", "`Qwen/Qwen3-4B-Instruct-2507`", "The Hugging Face repository that is downloaded"],
      ["`cpu`", "`auto`", "Sized to the free physical cores of one NUMA node"],
      ["`memory`", "`64Gi`", "Memory for the serving pod"],
      ["`args`", "`--enable-auto-tool-choice --tool-call-parser hermes`", "Tool calling is on, with the parser that matches this model"]
     ]
    },
    "cmd": [
     {
      "t": "Check the catalog entry and the free cores",
      "c": "./model-manager list --catalog | grep -i qwen     # qwen3-4b is in the catalog\n./model-manager cpu-collisions-check               # CPU pinning and NUMA layout today\n./model-manager deploy qwen3-4b --dry-run          # the manifest, without applying it"
     },
     {
      "t": "Deploy the model on Xeon",
      "c": "./model-manager deploy qwen3-4b --wait\n./model-manager list --deployed\nkubectl get llminferenceservices -n llm-inference"
     },
     {
      "t": "Call it through the gateway",
      "c": "MK=$(kubectl get secret litellm-master-key -n litellm -o jsonpath='{.data.master_key}' | base64 -d)\n\ncurl -s --cacert \"$CA\" --noproxy '*' --resolve \"litellm.$DOMAIN:443:$GATEWAY_IP\" \\\n  https://litellm.$DOMAIN/v1/chat/completions \\\n  -H \"Authorization: Bearer $MK\" -H \"Content-Type: application/json\" \\\n  -d '{\"model\":\"qwen3-4b\",\"messages\":[{\"role\":\"user\",\"content\":\"Say hello in one sentence.\"}],\"max_tokens\":64}' \\\n  | jq -r '.choices[0].message.content'"
     },
     {
      "t": "Watch it serve, and remove it when you are done",
      "c": "kubectl logs -n llm-inference -l app.kubernetes.io/name=qwen3-4b -f\n\n./model-manager undeploy qwen3-4b --wait    # weights stay on the volume"
     }
    ],
    "verify": [
     "`deploy --wait` returns and prints a box with the model's endpoint and a ready-to-run `curl` command.",
     "`./model-manager list --deployed` shows `qwen3-4b` next to `qwen2-5-coder-14b`.",
     "The chat call returns a sentence from the model."
    ],
    "wrong": [
     [
      "`NRI pre-flight failed: not enough physical cores`, or `cpu: auto — only N free CPUs per NUMA node`",
      "The models already running hold the free cores. This is expected on a node with a single NUMA node, where the default model takes them all. Pass an explicit size, for example `./model-manager deploy qwen3-4b --cpu 16 --wait`, set an explicit `cpu:` for the default model in `env/<name>/models.yaml`, undeploy a model or add a node."
     ],
     [
      "The model pod stays `Pending`",
      "No node has 64Gi of memory free: `kubectl describe pod -n llm-inference -l app.kubernetes.io/name=qwen3-4b`."
     ],
     [
      "`--wait` times out on the first deploy",
      "The download is still running. The default is 900 seconds; raise it with `--wait-timeout <seconds>` and deploy again."
     ]
    ],
    "notes": [
     "To make the research agent use this model directly, add `qwen3-4b` to the agent's virtual key in the next step and run the agent with `CHAT_MODEL=qwen3-4b`. To let the Hybrid Router choose it for easy prompts instead, add it to the router's `SIMPLE` tier.",
     "The `--cpu 16` in the fix above is an example value for this site, not a documented recommendation. Choose a number that fits the free cores `cpu-collisions-check` reports."
    ],
    "links": [
     ["Supported models", "components.html#models"],
     ["Hybrid Router tiers", "components.html#hybrid-router/config/tier_candidates"],
     ["CPU pinning", "components.html#nri"]
    ],
    "c": ["model-manager", "models", "runtimes", "nri", "litellm"],
    "src": [
     "tm:docs/getting-started/deploy-models.md",
     "tm:docs/reference/cli.md",
     "inf:docs/configuration/catalog.md",
     "inf:model_manager/models.yaml",
     "at:docs/xeon-model-configuration.md"
    ]
   },
   {
    "id": "agent-platform",
    "title": "Prepare the platform for the agent",
    "time": "15 minutes, plus the model download",
    "goal": "Two things the default install does not include: an embedding model, and a key for this agent.",
    "text": [
     "Deploy `bge-base-en` from the catalog. `model-manager` registers it with the gateway, so it is called by name like any other model.",
     "Create a virtual key for the agent, limited to the models it needs and capped by a budget. This is the only credential the agent holds for model access."
    ],
    "cmd": [
     {
      "t": "Deploy the embedding model",
      "c": "./model-manager deploy bge-base-en --wait\n./model-manager list --deployed"
     },
     {
      "t": "Create the agent's virtual key",
      "c": "MK=$(kubectl get secret litellm-master-key -n litellm -o jsonpath='{.data.master_key}' | base64 -d)\nkubectl port-forward -n litellm svc/litellm 4000:4000 &\n\ncurl -s http://localhost:4000/key/generate \\\n  -H \"Authorization: Bearer $MK\" -H \"Content-Type: application/json\" \\\n  -d '{\"models\":[\"hybrid-router\",\"qwen2-5-coder-14b\",\"qwen3-4b\",\"bge-base-en\"],\"key_alias\":\"research-agent\",\"max_budget\":5,\"duration\":\"30d\"}' | jq -r '.key'"
     },
     {
      "t": "Check the embedding model through the gateway",
      "c": "curl -s --cacert \"$CA\" --noproxy '*' --resolve \"litellm.$DOMAIN:443:$GATEWAY_IP\" \\\n  https://litellm.$DOMAIN/v1/embeddings \\\n  -H \"Authorization: Bearer <virtual key>\" -H \"Content-Type: application/json\" \\\n  -d '{\"model\":\"bge-base-en\",\"input\":\"hello\"}' | jq '.data[0].embedding | length'\n# 768"
     }
    ],
    "verify": [
     "`./model-manager list --deployed` shows `bge-base-en` and `qwen2-5-coder-14b`.",
     "The embeddings call returns a vector of length 768."
    ],
    "wrong": [
     [
      "The embedding model pod stays `Pending`",
      "Not enough free CPU or memory on any node; see Add, remove and scale models."
     ],
     [
      "`401` with the new key",
      "The model is not on the key's allow-list, or the key has expired."
     ]
    ],
    "notes": [
     "Out of the box the Hybrid Router has one chat model to choose from. Deploy a second, such as `qwen3-coder-30b`, and map it to the COMPLEX and REASONING tiers if you want harder prompts routed to a larger model."
    ],
    "links": [
     [
      "Hybrid Router tiers",
      "components.html#hybrid-router/config/tier_candidates"
     ],
     [
      "Supported models",
      "components.html#models"
     ]
    ],
    "c": [
     "model-manager",
     "models",
     "litellm",
     "hybrid-router"
    ],
    "src": [
     "tm:docs/getting-started/deploy-models.md",
     "tm:docs/deployment/install-platform.md",
     "at:docs/multi-node-deployment.md"
    ]
   },
   {
    "id": "agent-workspace",
    "title": "Set up the workspace",
    "time": "15 minutes",
    "goal": "Run the agent first from the deploy node, where `kubectl` and the CA certificate already are. The sandbox router and pgvector are in-cluster only, so reach them through port-forwards.",
    "text": [
     "The agent needs three things from the cluster besides its virtual key: the gateway address and CA certificate, a token for the sandbox router, and the pgvector connection string.",
     "The router accepts any Kubernetes ServiceAccount token. A token from `kubectl create token` expires, by default after an hour, so create a new one when the router starts answering `401`."
    ],
    "cmd": [
     {
      "t": "Python environment and the agent",
      "c": "python3 -m venv ~/research-agent && source ~/research-agent/bin/activate\npip install openai \"psycopg[binary]\" k8s-agent-sandbox==1.0.10\n# save research_agent.py from this site into the current folder"
     },
     {
      "t": "Gateway, from the toolkit-manager folder",
      "c": "export KUBECONFIG=$(pwd)/env/local/kubeconfig.yaml\nDOMAIN=$(yq '.base_domain_name' env/local/global_config.yaml)\nGATEWAY_IP=$(kubectl get svc -n envoy-gateway-system \\\n  -l gateway.envoyproxy.io/owning-gateway-name=eg-gateway \\\n  -o jsonpath='{.items[0].status.loadBalancer.ingress[0].ip}')\necho \"$GATEWAY_IP litellm.$DOMAIN\" | sudo tee -a /etc/hosts     # the name must resolve here\n\nexport BASE_URL=https://litellm.$DOMAIN/v1\nexport TOKEN=<virtual key from the previous step>\nexport SSL_CERT_FILE=$(pwd)/env/local/logs/toolkit-manager-ca.crt\nexport NO_PROXY=$NO_PROXY,.$DOMAIN,localhost,127.0.0.1           # behind a proxy"
     },
     {
      "t": "Sandbox router and pgvector",
      "c": "kubectl port-forward -n agent-sandbox-system svc/sandbox-router-svc 8080:8080 &\nkubectl port-forward -n pgvector svc/pgvector 5432:5432 &\n\nexport ROUTER_AUTH_TOKEN=$(kubectl create token default -n agent-sandbox-system)\nexport DATABASE_URL=$(kubectl get secret pgvector-credentials -n pgvector \\\n  -o jsonpath='{.data.DATABASE_URL}' | base64 -d \\\n  | sed 's/pgvector.pgvector.svc.cluster.local/localhost/')"
     }
    ],
    "verify": [
     "`curl -s http://localhost:8080/healthz` returns `{\"status\":\"ok\"}`.",
     "`python -c \"import os, psycopg; print(psycopg.connect(os.environ['DATABASE_URL']).execute('select 1').fetchone())\"` prints `(1,)`.",
     "`python -c \"from openai import OpenAI; import os; print([m.id for m in OpenAI(base_url=os.environ['BASE_URL'], api_key=os.environ['TOKEN']).models.list()])\"` lists the three models on the key."
    ],
    "wrong": [
     [
      "Certificate error from Python",
      "`SSL_CERT_FILE` is not set to the toolkit CA certificate."
     ],
     [
      "The gateway call hangs or returns a proxy error page",
      "The request went to the corporate proxy: add the domain to `NO_PROXY`."
     ]
    ],
    "c": [
     "agent-sandbox",
     "pgvector",
     "edge"
    ],
    "src": [
     "at:docs/agent-sandbox.md",
     "at:docs/backend-connection-reference.md",
     "tm:docs/getting-started/deploy-models.md"
    ]
   },
   {
    "id": "agent-plan",
    "title": "Plan: call the gateway, let the router pick the model",
    "time": "10 minutes",
    "goal": "The first stage turns one question into a few specific sub-questions. It is also the whole of the agent's model integration: a base URL, a key and a model name.",
    "text": [
     "The agent asks for the model `hybrid-router`. The router scores the prompt and picks a real model from the matching tier, so the agent's code does not change when models are added or moved between CPU and GPU.",
     "Small models do not always return clean JSON. The function takes the first list it finds and falls back to the original question, so a bad plan degrades the result instead of crashing the run."
    ],
    "cmd": [
     {
      "t": "research_agent.py: setup",
      "c": "import base64, json, os, sys, uuid\n\nimport psycopg\nfrom openai import OpenAI\nfrom k8s_agent_sandbox import SandboxClient\nfrom k8s_agent_sandbox.models import SandboxDirectConnectionConfig\n\nCHAT_MODEL = os.environ.get(\"CHAT_MODEL\", \"hybrid-router\")   # the router picks the real model\nEMBED_MODEL = os.environ.get(\"EMBED_MODEL\", \"bge-base-en\")   # 768-dimension embeddings\nllm = OpenAI(base_url=os.environ[\"BASE_URL\"], api_key=os.environ[\"TOKEN\"])\n\n\ndef ask(system, user, max_tokens=800):\n    \"\"\"One chat call through the gateway.\"\"\"\n    r = llm.chat.completions.create(\n        model=CHAT_MODEL, max_tokens=max_tokens,\n        messages=[{\"role\": \"system\", \"content\": system}, {\"role\": \"user\", \"content\": user}])\n    return (r.choices[0].message.content or \"\").strip()\n"
     },
     {
      "t": "research_agent.py: plan",
      "c": "def plan(question, n=3):\n    \"\"\"Break the question into a few specific sub-questions.\"\"\"\n    text = ask(\"You plan research. Reply with a JSON list of strings and nothing else.\",\n               f\"Break this question into {n} specific sub-questions:\\n{question}\", 300)\n    try:\n        subs = json.loads(text[text.index(\"[\"): text.rindex(\"]\") + 1])\n        return [str(s) for s in subs][:n] or [question]\n    except ValueError:            # the model did not return a list: research the question as it is\n        return [question]\n"
     }
    ],
    "verify": [
     "`python -c \"import research_agent as a; print(a.plan('How does NUMA-aware CPU pinning affect LLM inference throughput?'))\"` prints a list of three sub-questions."
    ],
    "wrong": [
     [
      "The list has one item, the original question",
      "The model did not return a JSON list. Try again, or set `CHAT_MODEL` to a specific larger model."
     ],
     [
      "`404` No matching route found",
      "`hybrid-router` is not on the key's allow-list, or `hybrid_router_enabled` is off."
     ]
    ],
    "links": [
     [
      "How the router chooses",
      "components.html#hybrid-router"
     ],
     [
      "The request path",
      "flows.html#request"
     ]
    ],
    "c": [
     "litellm",
     "hybrid-router",
     "guardrails"
    ],
    "src": [
     "tm:docs/reference/integration.md",
     "at:docs/hybrid-router.md"
    ]
   },
   {
    "id": "agent-gather",
    "title": "Gather: read the sources inside a sandbox",
    "time": "15 minutes",
    "goal": "Fetching and parsing pages from the internet is the riskiest thing this agent does. It happens in a sandbox, and only text comes back.",
    "text": [
     "`create_sandbox` claims a ready pod from the warm pool `python-pool`, so there is no start-up wait. The agent adds the router token to the sandbox's HTTP session, runs a small fetch script once per source, and always terminates the sandbox at the end.",
     "`commands.run` starts a command without a shell, so the pipe is wrapped in `sh -c`. The script and the URL are passed base64-encoded so that nothing in a URL can break out of the command line.",
     "Sandbox code reaches public addresses only. Private ranges, the node, the Kubernetes API and cluster services are blocked, which is what stops a malicious page from turning the sandbox against the cluster."
    ],
    "cmd": [
     {
      "t": "research_agent.py: gather",
      "c": "# Runs inside the sandbox: fetch one page and print its visible text.\nFETCH = r'''\nimport base64, html.parser, sys, urllib.request\nclass Text(html.parser.HTMLParser):\n    def __init__(self):\n        super().__init__(); self.out = []; self.skip = 0\n    def handle_starttag(self, tag, attrs):\n        if tag in (\"script\", \"style\", \"noscript\"): self.skip += 1\n    def handle_endtag(self, tag):\n        if tag in (\"script\", \"style\", \"noscript\") and self.skip: self.skip -= 1\n    def handle_data(self, data):\n        if not self.skip and data.strip(): self.out.append(data.strip())\nurl = base64.b64decode(sys.argv[1]).decode()\nreq = urllib.request.Request(url, headers={\"User-Agent\": \"research-agent\"})\nraw = urllib.request.urlopen(req, timeout=30).read(2000000).decode(\"utf-8\", \"replace\")\np = Text(); p.feed(raw); print(\" \".join(p.out)[:60000])\n'''\n\n\ndef gather(urls):\n    \"\"\"Read every source inside one sandbox, so untrusted pages never touch this machine.\"\"\"\n    client = SandboxClient(connection_config=SandboxDirectConnectionConfig(\n        api_url=os.environ.get(\"SANDBOX_URL\", \"http://localhost:8080\")))\n    sandbox = client.create_sandbox(warmpool=\"python-pool\", namespace=\"agent-sandbox-system\")\n    sandbox.connector.session.headers[\"Authorization\"] = f\"Bearer {os.environ['ROUTER_AUTH_TOKEN']}\"\n    script = base64.b64encode(FETCH.encode()).decode()\n    pages = {}\n    try:\n        for url in urls:\n            arg = base64.b64encode(url.encode()).decode()\n            # commands.run starts without a shell, so wrap the pipe in sh -c\n            r = sandbox.commands.run(f'sh -c \"echo {script} | base64 -d | python3 - {arg}\"')\n            if (r.stdout or \"\").strip():\n                pages[url] = r.stdout\n            else:\n                print(f\"  skipped {url}: {(getattr(r, 'stderr', '') or '').strip()[-200:]}\", file=sys.stderr)\n    finally:\n        sandbox.terminate()\n    return pages\n"
     }
    ],
    "verify": [
     "`python -c \"import research_agent as a; print({u: len(t) for u, t in a.gather(['https://example.com']).items()})\"` prints the URL with a character count.",
     "`kubectl get pods -n agent-sandbox-system` shows the warm pool back at its full size shortly afterwards."
    ],
    "wrong": [
     [
      "`401` from the router",
      "The ServiceAccount token is missing or has expired; create a new one."
     ],
     [
      "Every source is skipped",
      "The sandbox cannot reach the address. Private addresses are blocked by design, and that includes a corporate proxy on a private address."
     ],
     [
      "`create_sandbox` waits a long time",
      "The warm pool is empty: `kubectl get sandboxwarmpool -n agent-sandbox-system`."
     ]
    ],
    "notes": [
     "For sources you do not trust at all, the same code runs in a Kata microVM sandbox by switching to the Kata warm pool."
    ],
    "links": [
     [
      "Running agent-written code safely",
      "flows.html#code"
     ],
     [
      "Kata microVM sandboxes",
      "components.html#kata"
     ]
    ],
    "c": [
     "agent-sandbox",
     "kata"
    ],
    "src": [
     "at:docs/agent-sandbox.md",
     "at:docs/backend-connection-reference.md"
    ]
   },
   {
    "id": "agent-memory",
    "title": "Remember: embeddings and pgvector",
    "time": "15 minutes",
    "goal": "Pages are too long to hand to a model whole. Store them as passages with embeddings, and pull back only the passages that match each sub-question.",
    "text": [
     "`embed` calls the gateway's embeddings endpoint with the same key as the chat calls. `remember` cuts each page into passages, embeds them in batches and inserts them into a `vector(768)` column, which is the size `bge-base-en` produces.",
     "`recall` orders by `<=>`, pgvector's cosine distance, and returns the closest passages for one run. Every run gets its own ID, so earlier research stays in the table and can be reused."
    ],
    "cmd": [
     {
      "t": "research_agent.py: memory",
      "c": "def embed(texts):\n    r = llm.embeddings.create(model=EMBED_MODEL, input=texts)\n    return [d.embedding for d in r.data]\n\n\ndef vec(v):\n    return \"[\" + \",\".join(f\"{x:.6f}\" for x in v) + \"]\"\n\n\ndef remember(db, run, pages, size=1200):\n    \"\"\"Chunk each page, embed the chunks and store them in pgvector.\"\"\"\n    db.execute(\"CREATE TABLE IF NOT EXISTS research_chunks (\"\n               \"id bigserial PRIMARY KEY, run text, url text, chunk text, embedding vector(768))\")\n    for url, text in pages.items():\n        chunks = [text[i:i + size] for i in range(0, len(text), size)][:40]\n        for i in range(0, len(chunks), 16):\n            batch = chunks[i:i + 16]\n            for chunk, e in zip(batch, embed(batch)):\n                db.execute(\"INSERT INTO research_chunks (run, url, chunk, embedding) \"\n                           \"VALUES (%s, %s, %s, %s::vector)\", (run, url, chunk, vec(e)))\n    db.commit()\n\n\ndef recall(db, run, query, k=4):\n    \"\"\"The k passages closest in meaning to the query.\"\"\"\n    return db.execute(\"SELECT url, chunk FROM research_chunks WHERE run = %s \"\n                      \"ORDER BY embedding <=> %s::vector LIMIT %s\",\n                      (run, vec(embed([query])[0]), k)).fetchall()\n"
     }
    ],
    "verify": [
     "After a run, `SELECT run, count(*) FROM research_chunks GROUP BY run;` shows the passages stored for it."
    ],
    "wrong": [
     [
      "`type \"vector\" does not exist`",
      "The extension is not enabled in this database. `./toolkit_manager.sh validate agent-toolkit` checks the pgvector extension."
     ],
     [
      "`expected 768 dimensions`",
      "A different embedding model is in use; change the column size to match it."
     ]
    ],
    "links": [
     [
      "Memory and retrieval flow",
      "flows.html#memory"
     ]
    ],
    "c": [
     "pgvector",
     "models"
    ],
    "src": [
     "at:docs/backend-connection-reference.md",
     "tm:docs/reference/integration.md"
    ]
   },
   {
    "id": "agent-run",
    "title": "Synthesise, and run it end to end",
    "time": "5 to 15 minutes per run",
    "goal": "The last stage answers each sub-question from its closest passages, then writes one brief that keeps the citations.",
    "text": [
     "Each answer is restricted to numbered passages and told to say so when they do not answer the question. The final call only merges the notes. Keeping the model inside retrieved text is what makes the citations checkable.",
     "The example run uses three public guides from the toolkit's own repositories as sources."
    ],
    "cmd": [
     {
      "t": "research_agent.py: synthesise",
      "c": "def research(question, urls):\n    run = uuid.uuid4().hex[:8]\n    subs = plan(question)\n    print(f\"plan: {len(subs)} sub-questions\", file=sys.stderr)\n    pages = gather(urls)\n    if not pages:\n        sys.exit(\"No source could be read.\")\n    print(f\"gathered: {len(pages)} of {len(urls)} sources\", file=sys.stderr)\n\n    sources, notes = [], []\n    with psycopg.connect(os.environ[\"DATABASE_URL\"]) as db:\n        remember(db, run, pages)\n        for sub in subs:\n            passages = []\n            for url, chunk in recall(db, run, sub):\n                if url not in sources:\n                    sources.append(url)\n                passages.append(f\"[{sources.index(url) + 1}] {chunk}\")\n            answer = ask(\"Answer only from the numbered passages and cite them as [n]. \"\n                         \"If they do not answer the question, say so.\",\n                         f\"Question: {sub}\\n\\nPassages:\\n\" + \"\\n\\n\".join(passages), 500)\n            notes.append(f\"## {sub}\\n{answer}\")\n\n    report = ask(\"You write concise research briefs. Keep every [n] citation. \"\n                 \"Do not add facts that are not in the notes.\",\n                 f\"Question: {question}\\n\\nNotes:\\n\" + \"\\n\\n\".join(notes), 1200)\n    return report + \"\\n\\nSources\\n\" + \"\\n\".join(f\"[{i + 1}] {u}\" for i, u in enumerate(sources))\n\n\nif __name__ == \"__main__\":\n    if len(sys.argv) < 3:\n        sys.exit('usage: research_agent.py \"<question>\" <url> [<url> ...]')\n    print(research(sys.argv[1], sys.argv[2:]))\n"
     },
     {
      "t": "Run it",
      "c": "python research_agent.py \\\n  \"How does NUMA-aware CPU pinning affect LLM inference throughput on Xeon?\" \\\n  https://raw.githubusercontent.com/intel/agent-toolkit/main/docs/xeon-model-configuration.md \\\n  https://raw.githubusercontent.com/intel/enterprise-inference/main/docs/reference/cpu-pinning.md \\\n  https://raw.githubusercontent.com/intel/toolkit-manager/main/docs/configuration/nri-cpu-balloons.md"
     },
     {
      "t": "What to expect",
      "c": "plan: 3 sub-questions\ngathered: 3 of 3 sources\n<a brief of a few paragraphs, with [1] [2] [3] citations>\n\nSources\n[1] https://raw.githubusercontent.com/...\n[2] https://raw.githubusercontent.com/...\n[3] https://raw.githubusercontent.com/..."
     }
    ],
    "verify": [
     "The run prints the plan and gather lines, then a brief whose citations match the numbered sources.",
     "Opening a cited source confirms the claim it is attached to."
    ],
    "wrong": [
     [
      "`No source could be read.`",
      "See Gather: the sandbox could not reach any source."
     ],
     [
      "A request fails with a context-length error",
      "Lower `k` in `recall` or `size` in `remember`."
     ],
     [
      "Slow on CPU",
      "Expected for a 14B model: the run makes five chat calls. Lower `max_tokens`, or route simple calls to a smaller model."
     ]
    ],
    "notes": [
     "This example was written for this site. Its logic was exercised against stand-ins for the gateway, sandbox and database; it has not been run on a live stack, so treat the first run as a test."
    ],
    "links": [
     [
      "Download research_agent.py",
      "examples/research_agent.py"
     ]
    ],
    "c": [
     "litellm",
     "hybrid-router",
     "pgvector",
     "agent-sandbox"
    ],
    "src": [
     "tm:docs/reference/integration.md",
     "at:docs/agent-sandbox.md"
    ]
   },
   {
    "id": "agent-observe",
    "title": "Watch the run in Langfuse and LiteLLM",
    "time": "10 minutes",
    "goal": "The agent has no logging or metrics code. See what the platform recorded about it anyway.",
    "text": [
     "LiteLLM sends a trace to Langfuse for every call, with the model the router picked, the tokens and the latency. One run of this agent produces five chat traces and the embedding calls.",
     "LiteLLM also tracks spend against the virtual key, so the budget you set when creating the key is enforced per agent."
    ],
    "cmd": [
     {
      "t": "Sign in to Langfuse at https://langfuse.<domain>, project inference",
      "c": "kubectl get secret langfuse-secrets -n langfuse -o jsonpath='{.data.admin_email}' | base64 -d; echo\nkubectl get secret langfuse-secrets -n langfuse -o jsonpath='{.data.admin_password}' | base64 -d; echo"
     },
     {
      "t": "Spend per key, and the router's decisions",
      "c": "curl -s \"http://localhost:4000/key/list?return_full_object=true\" -H \"Authorization: Bearer $MK\" | jq .\n\nkubectl logs -n litellm deploy/litellm -c litellm --since=15m | grep -i hybrid"
     }
    ],
    "verify": [
     "Langfuse shows the run's calls, each with a model name, token counts and latency.",
     "The `research-agent` key shows spend above zero."
    ],
    "wrong": [
     [
      "No traces in Langfuse",
      "Check that the calls went to `litellm.<domain>`, and that `langfuse_enabled` is not `false`."
     ]
    ],
    "links": [
     [
      "Langfuse",
      "components.html#langfuse"
     ],
     [
      "Dashboards and logs",
      "components.html#obs"
     ]
    ],
    "c": [
     "langfuse",
     "litellm",
     "obs"
    ],
    "src": [
     "at:docs/single-node-deployment.md",
     "tm:docs/reference/integration.md",
     "tm:docs/deployment/install-platform.md"
    ]
   },
   {
    "id": "agent-production",
    "title": "Move it into the cluster, then grow it",
    "time": "Half a day",
    "goal": "The same file runs as a pod. What changes is where the addresses and credentials come from, and one platform setting.",
    "text": [
     "Shared backends are reachable from any namespace labelled for the ambient mesh. LiteLLM additionally admits only the namespaces listed in `litellm_allowed_namespaces`, so add the agent's namespace there and re-run the install.",
     "Inside the cluster there are no port-forwards and no CA file: the agent uses the in-cluster service addresses, its own ServiceAccount token for the sandbox router, and Secrets for the virtual key and the database URL."
    ],
    "table": {
     "head": [
      "Setting",
      "On the deploy node",
      "In the cluster"
     ],
     "rows": [
      [
       "`BASE_URL`",
       "`https://litellm.<domain>/v1`",
       "`http://litellm.litellm.svc.cluster.local:4000/v1`"
      ],
      [
       "`SANDBOX_URL`",
       "`http://localhost:8080`",
       "`http://sandbox-router-svc.agent-sandbox-system.svc.cluster.local:8080`"
      ],
      [
       "`DATABASE_URL`",
       "Secret value with `localhost`",
       "Secret `pgvector-credentials` as it is"
      ],
      [
       "`ROUTER_AUTH_TOKEN`",
       "`kubectl create token`",
       "The pod's own ServiceAccount token"
      ],
      [
       "`SSL_CERT_FILE`",
       "Toolkit CA certificate",
       "Not needed"
      ]
     ]
    },
    "cmd": [
     {
      "t": "Platform side",
      "c": "kubectl create namespace research\nkubectl label namespace research istio.io/dataplane-mode=ambient\n\n# env/local/config.agent-toolkit.yaml: add the namespace to the list LiteLLM admits\nlitellm_allowed_namespaces:\n  - \"{{ gateway_namespace | default('envoy-gateway-system') }}\"\n  - \"{{ litellm_namespace | default('litellm') }}\"\n  - \"{{ agent_sandbox_namespace }}\"\n  - \"{{ kuberay_namespace }}\"\n  - \"research\"\n\n./toolkit_manager.sh install agent-toolkit --env local\n\nkubectl -n research create secret generic research-agent \\\n  --from-literal=TOKEN=<virtual key> \\\n  --from-literal=DATABASE_URL=\"$(kubectl get secret pgvector-credentials -n pgvector -o jsonpath='{.data.DATABASE_URL}' | base64 -d)\""
     }
    ],
    "verify": [
     "A pod in the `research` namespace gets a model list from `http://litellm.litellm.svc.cluster.local:4000/v1/models` with the virtual key.",
     "The same run completes from inside the cluster with no port-forward."
    ],
    "wrong": [
     [
      "The pod cannot reach LiteLLM",
      "The namespace is not in `litellm_allowed_namespaces`, or is not labelled for the ambient mesh."
     ]
    ],
    "notes": [
     "Where to take it next, each with a switch already in the toolkit: fetch sources in parallel with KubeRay (`kuberay_enabled: true`), isolate untrusted sources in Kata microVMs (`kata_containers_enabled: true`), checkpoint long runs in Redis Stack, and add a search tool through MCP so the agent finds its own sources."
    ],
    "links": [
     [
      "Parallel tool fan-out",
      "flows.html#fanout"
     ],
     [
      "KubeRay",
      "components.html#kuberay"
     ],
     [
      "Redis Stack",
      "components.html#redis"
     ],
     [
      "MCP and tools",
      "components.html#mcp"
     ]
    ],
    "c": [
     "litellm",
     "kuberay",
     "kata",
     "redis",
     "mcp"
    ],
    "src": [
     "at:config.yaml",
     "at:docs/backend-connection-reference.md",
     "at:docs/openshell.md",
     "at:docs/kuberay.md"
    ]
   }
  ]
 }
];

  return { meta, links, blocks, components, flows, personas, solutions, learn };
})();
