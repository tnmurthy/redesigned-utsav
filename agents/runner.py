"""Automation runner for Redesigned-Utsav Phase 1 subagents."""

import argparse
import datetime
import sys
import time
from typing import List, Any

# Add the agents directory to the path for imports
sys.path.insert(0, '.')

from agents.identity_agent import IdentityAgent
from agents.temple_catalog_agent import TempleCatalogAgent
from agents.booking_agent import BookingAgent
from agents.payments_agent import PaymentAgent
from agents.notifications_agent import NotificationAgent
from agents.documentation_agent import DocumentationAgent
from agents.uiux_agent import UIUXAgent
from agents.ingestion_agent import IngestionAgent
from agents.volunteer_agent import VolunteerAgent
from agents.analytics_agent import AnalyticsAgent


AGENT_CLASSES = [
    IdentityAgent,
    TempleCatalogAgent,
    BookingAgent,
    PaymentAgent,
    NotificationAgent,
    UIUXAgent,
    IngestionAgent,
    VolunteerAgent,
    AnalyticsAgent,
    DocumentationAgent,
]


def run_all_agents() -> List[str]:
    status_lines = []
    cycle_timestamp = datetime.datetime.now().isoformat(timespec="seconds")

    all_task_rows: List[dict[str, str]] = []
    all_observations: List[Any] = []
    
    for agent_cls in AGENT_CLASSES:
        agent = agent_cls()
        status_lines.append(f"--- {agent.name} ---")
        try:
            observations = agent.run()
            all_observations.extend(observations)
            status_lines.append(f"{agent.name}: completed with {len(observations)} observations")
            if hasattr(agent, 'task_rows'):
                all_task_rows.extend(agent.task_rows())
        except Exception as exc:
            status_lines.append(f"{agent.name}: failed with {exc}")

    # Generate Notion update using DocumentationAgent
    try:
        doc_agent = DocumentationAgent()
        notion_update = doc_agent.generate_notion_update(
            cycle_number=getattr(run_all_agents, '_cycle_count', 1),
            timestamp=cycle_timestamp,
            task_rows=all_task_rows,
            observations=all_observations,
        )
        # Save Notion update to file
        with open('agents/notion-update.md', 'w', encoding='utf-8') as f:
            f.write(notion_update)
        status_lines.append("DocumentationAgent: generated Notion update (saved to agents/notion-update.md)")
    except Exception as exc:
        status_lines.append(f"DocumentationAgent: failed to generate Notion update: {exc}")
        import traceback
        status_lines.append(traceback.format_exc())

    return status_lines


def supervise(interval_minutes: int, cycles: int = 0) -> None:
    if interval_minutes <= 0:
        raise ValueError("interval_minutes must be greater than zero")

    cycle = 0
    while True:
        cycle += 1
        # Store cycle count for Notion updates
        run_all_agents._cycle_count = cycle

        timestamp = datetime.datetime.now().isoformat(timespec="seconds")
        print(f"\n[Supervise] Cycle {cycle} at {timestamp}")
        print("Starting Phase 1 agent run...")
        status_lines = run_all_agents()
        for line in status_lines:
            print(line)
        print(f"[Supervise] Cycle {cycle} complete. Next run in {interval_minutes} minutes.")

        if cycles and cycle >= cycles:
            print("Supervision complete: reached configured cycle count.")
            break

        time.sleep(interval_minutes * 60)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run Redesigned-Utsav Phase 1 subagent automation.")
    parser.add_argument("--interval", type=int, default=0, help="Run recurring supervision every N minutes.")
    parser.add_argument("--cycles", type=int, default=0, help="Optional cycle limit when using --interval.")
    parser.add_argument("--once", action="store_true", help="Run one automation pass and exit.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    if args.once or args.interval == 0:
        print("Running a single agent automation pass...")
        status_lines = run_all_agents()
        for line in status_lines:
            print(line)
        return

    print(f"Starting supervision every {args.interval} minutes...")
    supervise(args.interval, cycles=args.cycles)


if __name__ == "__main__":
    main()
