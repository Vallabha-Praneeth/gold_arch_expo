import os
import json
from openai import OpenAI

client = OpenAI()

# ---------- File collection helpers ----------

SKIP_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".mp4", ".mov", ".zip",
    ".tar", ".gz", ".rar", ".7z", ".pyc", ".so", ".dylib", ".db"
}

MAX_CHARS_PER_FILE = 8000  # safety truncation per file


def iter_project_files(root: str):
    """Yield (path, content) for all text-ish files under root."""
    for folder, _, files in os.walk(root):
        for fname in files:
            path = os.path.join(folder, fname)
            # Skip obvious binary / junk
            if any(fname.lower().endswith(ext) for ext in SKIP_EXTENSIONS):
                continue
            if fname.startswith("."):
                continue

            try:
                with open(path, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
                if not content.strip():
                    continue
                yield path, content[:MAX_CHARS_PER_FILE]
            except Exception:
                # If anything fails (binary, perms, etc), just skip
                continue


# ---------- Phase 1: per-file summaries ----------

def summarize_file(path: str, content: str) -> str:
    """Summarise one file using a small model."""
    prompt = (
        "You are helping prepare a deep research overview of a project.\n"
        f"File path: {path}\n\n"
        "Summarise this file in 150–250 words. Include:\n"
        "- What this file is for\n"
        "- Important functions / configs / data structures\n"
        "- How it seems to fit into the overall system.\n"
        "Use concise bullet points where helpful."
    )

    resp = client.responses.create(
        model="gpt-4.1-mini",  # small, cheap summariser
        input=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "input_text",
                        "text": prompt + "\n\n--- FILE CONTENT START ---\n" + content,
                    }
                ],
            }
        ],
    )

    return resp.output_text


def build_project_summaries(root: str):
    """Loop over files and build a list of {path, summary}. Also cache to disk."""
    summaries = []
    print("🔍 Phase 1: summarising individual files...")
    for path, content in iter_project_files(root):
        print(f"  • Summarising {path} ...")
        summary = summarize_file(path, content)
        summaries.append({"path": path, "summary": summary})
    print(f"✅ Finished summaries for {len(summaries)} files.\n")

    # Cache summaries for reuse
    with open("summaries_cache.json", "w", encoding="utf-8") as f:
        json.dump(summaries, f, indent=2)

    return summaries


# ---------- Phase 2: Deep research over summaries ----------

def run_deep_research(prompt: str, summaries):
    """Call Deep Research model on the summaries."""
    print("🧠 Phase 2: running Deep Research over all summaries...\n")

    summaries_text_parts = []
    for item in summaries:
        summaries_text_parts.append(
            f"FILE: {item['path']}\nSUMMARY:\n{item['summary']}\n\n"
        )

    combined_summaries = "".join(summaries_text_parts)

    full_input = (
        "You are in deep research mode.\n\n"
        "You are given summaries of many files from a single project directory.\n"
        "Use them to build a comprehensive understanding and then answer the user request.\n\n"
        "USER REQUEST:\n"
        f"{prompt}\n\n"
        "PROJECT FILE SUMMARIES:\n"
        f"{combined_summaries}"
    )

    resp = client.responses.create(
        model="o4-mini-deep-research-2025-06-26",
        input=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "input_text",
                        "text": full_input,
                    }
                ],
            }
        ],
        reasoning={"summary": "auto"},
        tools=[{"type": "web_search_preview"}],
    )

    print(resp.output_text)


# ---------- Cached reuse helper ----------

def deep_from_cache(prompt: str):
    """Reuse previously saved summaries instead of resummarising files."""
    if not os.path.exists("summaries_cache.json"):
        raise FileNotFoundError(
            "summaries_cache.json not found. Run deep_research once without --cached first."
        )

    with open("summaries_cache.json", "r", encoding="utf-8") as f:
        summaries = json.load(f)

    run_deep_research(prompt, summaries)


# ---------- Main entrypoint ----------

if __name__ == "__main__":
    import sys

    args = sys.argv[1:]
    use_cache = False

    # Optional first arg: --cached
    if args and args[0] == "--cached":
        use_cache = True
        args = args[1:]

    user_prompt = (
        " ".join(args)
        or "Give me a deep research style analysis of this project based on all files."
    )

    if use_cache:
        if os.path.exists("summaries_cache.json"):
            print("♻️ Using cached summaries from summaries_cache.json\n")
            deep_from_cache(user_prompt)
        else:
            print("⚠️ No cache found, running full summarisation once...\n")
            summaries = build_project_summaries(".")
            run_deep_research(user_prompt, summaries)
    else:
        summaries = build_project_summaries(".")
        run_deep_research(user_prompt, summaries)
