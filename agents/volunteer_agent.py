"""Phase 1 subagent for volunteer and check-in workflows."""

from dataclasses import dataclass
from typing import List, Dict
from agents.base_agent import BaseAgent, AgentObservation


@dataclass
class VolunteerAgent(BaseAgent):
    name: str = "VolunteerAgent"
    description: str = (
        "Manages check-in services, QR validation, and volunteer app workflows."
    )

    def initial_tasks(self) -> List[str]:
        return [
            "Define check-in point and gate management schema",
            "Implement QR code validation and ticket scanning logic",
            "Design volunteer app roles and access control (gate staff)",
            "Build real-time footfall and attendance tracking dashboards",
            "Support offline/sync mode for check-ins in low-connectivity areas",
            "Configure temple-specific check-in rules and instruction sets",
            "Integrate check-in service with the booking status lifecycle",
            "Establish audit trails for every scan and gate entry",
            "Add capacity alerts and gate-level monitoring for festival peaks",
            "Document volunteer APIs and scanner integration requirements",
            "Build test suite for concurrent scan handling and load testing",
            "Plan volunteer training materials and mobile app handoff",
        ]

    def task_rows(self) -> List[dict[str, str]]:
        workflow_id = "WF-VL-01"
        return [
            {
                "task_id": "VL-01",
                "task_name": "Define check-in point and gate management schema",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Architecture",
                "status": "Pending",
            },
            {
                "task_id": "VL-02",
                "task_name": "Implement QR code validation and scanning logic",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Scanning service",
                "status": "Completed",
            },
            {
                "task_id": "VL-03",
                "task_name": "Design volunteer app roles and access control",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Identity/Auth",
                "status": "Pending",
            },
            {
                "task_id": "VL-04",
                "task_name": "Build real-time attendance tracking dashboards",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Observability",
                "status": "Pending",
            },
            {
                "task_id": "VL-05",
                "task_name": "Support offline/sync mode for check-ins",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Reliability",
                "status": "Pending",
            },
            {
                "task_id": "VL-06",
                "task_name": "Configure temple-specific check-in rules",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Configuration",
                "status": "Pending",
            },
            {
                "task_id": "VL-07",
                "task_name": "Integrate check-in with booking lifecycle",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Integration",
                "status": "Pending",
            },
            {
                "task_id": "VL-08",
                "task_name": "Establish audit trails for every scan and entry",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Security/Compliance",
                "status": "Pending",
            },
            {
                "task_id": "VL-09",
                "task_name": "Add capacity alerts and gate-level monitoring",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Operations",
                "status": "Pending",
            },
            {
                "task_id": "VL-10",
                "task_name": "Document volunteer APIs and scanner requirements",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Documentation",
                "status": "Pending",
            },
            {
                "task_id": "VL-11",
                "task_name": "Build test suite for concurrent scan handling",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Quality",
                "status": "Pending",
            },
            {
                "task_id": "VL-12",
                "task_name": "Plan volunteer training and mobile app handoff",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Operations",
                "status": "Pending",
            },
        ]

    def run(self) -> List[AgentObservation]:
        """Entry point for the VolunteerAgent automation cycle."""
        observations = []
        for row in self.task_rows():
            if row['task_id'] == "VL-02" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Scanning Service: Implemented HTML5 QR Scanner PWA and CheckinViewSet validation logic.",
                    next_actions=["Proceed to VL-03: Design volunteer app roles"],
                    artifacts=["app/volunteer/scanner/page.tsx", "checkin/views.py"]
                ))
            else:
                observations.append(AgentObservation(
                    status="success",
                    summary=f"Volunteer task identified: {row['task_name']}",
                    next_actions=[f"Execute {row['process']} validation"],
                    artifacts=[]
                ))
        return observations
