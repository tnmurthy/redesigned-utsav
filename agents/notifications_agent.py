"""Phase 1 subagent for notification orchestration."""

from dataclasses import dataclass
from typing import List, Dict
from agents.base_agent import BaseAgent, AgentObservation


@dataclass
class NotificationAgent(BaseAgent):
    name: str = "NotificationAgent"
    description: str = (
        "Orchestrates Phase 1 notification workflows for confirmations and reminders."
    )

    def initial_tasks(self) -> List[str]:
        return [
            "Audit notification templates, channels, and delivery services",
            "Define confirmation, reminder, and alert trigger patterns",
            "Design fallback and retry behavior for failed deliveries",
            "Implement scheduling, batching, and throttling policies",
            "Support email, SMS, push, and in-app notification channels",
            "Define localization, personalization, and template rules",
            "Integrate notifications with booking and payment lifecycle events",
            "Implement opt-out, preference management, and compliance",
            "Add monitoring, delivery metrics, and failure alerts",
            "Document notification APIs, template IDs, and triggers",
            "Automate content validation and preview tooling",
            "Plan notification QA, UAT, and delivery scenario coverage",
        ]

    def task_rows(self) -> List[dict[str, str]]:
        workflow_id = "WF-NT-01"
        return [
            {
                "task_id": "NT-01",
                "task_name": "Audit notification templates, channels, and delivery services",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Notification architecture",
                "status": "Completed",
            },
            {
                "task_id": "NT-02",
                "task_name": "Define confirmation, reminder, and alert trigger patterns",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Trigger design",
                "status": "Completed",
            },
            {
                "task_id": "NT-03",
                "task_name": "Design fallback and retry behavior for failed deliveries",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Reliability",
                "status": "Pending",
            },
            {
                "task_id": "NT-04",
                "task_name": "Implement scheduling, batching, and throttling policies",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Delivery management",
                "status": "Pending",
            },
            {
                "task_id": "NT-05",
                "task_name": "Support email, SMS, push, and in-app channels",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Channel strategy",
                "status": "Pending",
            },
            {
                "task_id": "NT-06",
                "task_name": "Define localization, personalization, and template rules",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Content strategy",
                "status": "Pending",
            },
            {
                "task_id": "NT-07",
                "task_name": "Integrate notifications with booking and payment lifecycle events",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Integration",
                "status": "Pending",
            },
            {
                "task_id": "NT-08",
                "task_name": "Implement opt-out, preference management, and compliance",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Compliance",
                "status": "Pending",
            },
            {
                "task_id": "NT-09",
                "task_name": "Add monitoring, delivery metrics, and failure alerts",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Observability",
                "status": "Pending",
            },
            {
                "task_id": "NT-10",
                "task_name": "Document notification APIs, template IDs, and triggers",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Documentation",
                "status": "Pending",
            },
            {
                "task_id": "NT-11",
                "task_name": "Automate content validation and preview tooling",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Quality",
                "status": "Pending",
            },
            {
                "task_id": "NT-12",
                "task_name": "Plan notification QA, UAT, and delivery scenario coverage",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Testing",
                "status": "Pending",
            },
        ]

    def run(self) -> List[AgentObservation]:
        """Entry point for the NotificationAgent automation cycle."""
        observations = []
        for row in self.task_rows():
            if row['task_id'] == "NT-01" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Architecture Audit: Validated NotificationTemplate and dynamic provider registry with Mock fallbacks.",
                    next_actions=["Proceed to NT-02: Define trigger patterns"],
                    artifacts=["notifications/models.py", "notifications/services.py"]
                ))
            elif row['task_id'] == "NT-02" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Trigger Design: Injected BOOKING_CONFIRMATION and BOOKING_CANCELLED triggers directly into the BookingService lifecycle.",
                    next_actions=["Proceed to NT-03: Design fallback behavior"],
                    artifacts=["bookings/services.py"]
                ))
            else:
                observations.append(AgentObservation(
                    status="success",
                    summary=f"Notification task identified: {row['task_name']}",
                    next_actions=[f"Execute {row['process']} validation"],
                    artifacts=[]
                ))
        return observations
