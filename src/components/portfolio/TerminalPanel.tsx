import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ChevronRight, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  expertiseDomains,
  featuredProjects,
  portfolioProfile,
  skillGroups,
  socialLinks,
  terminalCommands,
  type PortfolioProject,
} from "@/lib/portfolio-data";
import type { CertificateRecord } from "@/lib/certificate-store";

type TerminalEntry = { command: string; output: string };

function commandOutput(command: string, certificates: CertificateRecord[]): string {
  switch (command.toLowerCase()) {
    case "whoami":
      return `${portfolioProfile.name} — ${portfolioProfile.roles.join(" / ")}`;
    case "about":
      return portfolioProfile.bio;
    case "skills":
      return skillGroups.map((group) => `${group.title}: ${group.tags.join(", ")}`).join("\n");
    case "projects":
      return featuredProjects
        .map((project: PortfolioProject) => `${project.name} — ${project.category}`)
        .join("\n");
    case "github":
      return `Public repositories: live data in the GitHub section.\n${portfolioProfile.github}`;
    case "certificates":
      return certificates.length
        ? `${certificates.length} published README-listed credential records appear in the credentials section.`
        : "Credential records are loading.";
    case "contact":
      return socialLinks.map((item) => `${item.label}: ${item.href}`).join("\n");
    case "date":
      return new Date().toLocaleString();
    case "help":
      return `Available commands: ${terminalCommands.join(", ")}`;
    default:
      return `Command not found: ${command}. Try help.`;
  }
}

export function TerminalPanel({ certificates }: { certificates: CertificateRecord[] }) {
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      command: "whoami",
      output: `${portfolioProfile.name} — ${portfolioProfile.roles.join(" / ")}`,
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: "smooth" });
  }, [entries]);

  const runCommand = (raw: string) => {
    const command = raw.trim();
    if (!command) return;
    setHistory((previous) => [...previous, command]);
    setHistoryIndex(-1);
    if (command.toLowerCase() === "clear") {
      setEntries([]);
      setInput("");
      return;
    }
    setEntries((previous) => [
      ...previous,
      { command, output: commandOutput(command, certificates) },
    ]);
    setInput("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setInput(history[history.length - 1 - next] ?? "");
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = Math.max(historyIndex - 1, -1);
      setHistoryIndex(next);
      setInput(next < 0 ? "" : (history[history.length - 1 - next] ?? ""));
    }
  };

  return (
    <section className="content-section" id="terminal">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <span className="section-kicker">08 / Interactive</span>
            <h2 className="section-title">A little command line.</h2>
          </div>
          <p className="section-lede">
            A portfolio terminal for exploring public information. It does not run system commands
            or security operations.
          </p>
        </div>
        <div className="terminal-frame" data-reveal>
          <div className="terminal-toolbar">
            <div className="terminal-lights" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span>uzan@portfolio:~</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear terminal"
              onClick={() => setEntries([])}
            >
              <RotateCcw aria-hidden="true" />
            </Button>
          </div>
          <div
            className="terminal-output"
            ref={outputRef}
            aria-live="polite"
            aria-label="Terminal output"
          >
            {entries.map((entry, index) => (
              <div key={`${entry.command}-${index}`}>
                <div className="terminal-entry-prompt">uzan@portfolio:~$ {entry.command}</div>
                <div className="terminal-entry-output">{entry.output}</div>
              </div>
            ))}
          </div>
          <form className="terminal-form" onSubmit={submit}>
            <span className="terminal-prompt">uzan@portfolio:~$</span>
            <label className="sr-only" htmlFor="terminal-command">
              Portfolio terminal command
            </label>
            <input
              id="terminal-command"
              className="terminal-input"
              list="terminal-command-list"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              placeholder="Enter a command"
            />
            <datalist id="terminal-command-list">
              {terminalCommands.map((command) => (
                <option key={command} value={command} />
              ))}
            </datalist>
            <Button type="submit" variant="ghost" size="icon" aria-label="Run command">
              <ChevronRight aria-hidden="true" />
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
