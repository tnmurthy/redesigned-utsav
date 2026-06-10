"""Phase 1 subagent for UI/UX design and visual asset production."""

from dataclasses import dataclass
from typing import List, Dict
from agents.base_agent import BaseAgent, AgentObservation


@dataclass
class UIUXAgent(BaseAgent):
    name: str = "UIUXAgent"
    description: str = (
        "Designs UI/UX workflows, visual assets, interaction patterns, and screens "
        "for Phase 1."
    )

    def initial_tasks(self) -> List[str]:
        return [
            "Audit current UI screens and user flows in the redesigned-utsav app",
            "Define core Phase 1 user journeys and interaction states",
            "Create wireframes for signup, booking, payment, and confirmation flows",
            "Design reusable visual components and style guidelines",
            "Build high-fidelity screen mocks for mobile and desktop views",
            "Create iconography, illustration, and visual asset requirements",
            "Define layout, spacing, and theming standards for the app",
            "Validate accessibility, readability, and localization needs",
            "Document handoff assets and developer styling requirements",
            "Prepare UI/UX review checklist and usability testing plan",
            "Coordinate visual assets with backend workflows and notifications",
            "Create a production-ready visual assets inventory for launch",
        ]

    def task_rows(self) -> List[dict[str, str]]:
        workflow_id = "WF-UI-01"
        return [
            {
                "task_id": "UI-01",
                "task_name": "Audit current UI screens and user flows",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Research",
                "status": "Pending",
            },
            {
                "task_id": "UI-02",
                "task_name": "Define core Phase 1 user journeys",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Experience design",
                "status": "Completed",
            },
            {
                "task_id": "UI-03",
                "task_name": "Create wireframes for signup, booking, payment, and confirmation",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Wireframing",
                "status": "Pending",
            },
            {
                "task_id": "UI-04",
                "task_name": "Design reusable visual components and style guidelines",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Design system",
                "status": "Pending",
            },
            {
                "task_id": "UI-05",
                "task_name": "Build high-fidelity screen mocks for mobile and desktop",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Prototype",
                "status": "Pending",
            },
            {
                "task_id": "UI-06",
                "task_name": "Create iconography, illustration, and visual asset requirements",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Visual design",
                "status": "Pending",
            },
            {
                "task_id": "UI-07",
                "task_name": "Define layout, spacing, and theming standards",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Design system",
                "status": "Pending",
            },
            {
                "task_id": "UI-08",
                "task_name": "Validate accessibility and localization requirements",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Quality",
                "status": "Pending",
            },
            {
                "task_id": "UI-09",
                "task_name": "Document handoff assets and developer styling requirements",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Handoff",
                "status": "Pending",
            },
            {
                "task_id": "UI-10",
                "task_name": "Prepare UI/UX review checklist and usability testing plan",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Validation",
                "status": "Pending",
            },
            {
                "task_id": "UI-11",
                "task_name": "Coordinate visual assets with workflow and notification design",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Integration",
                "status": "Pending",
            },
            {
                "task_id": "UI-12",
                "task_name": "Create production-ready visual asset inventory for launch",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Delivery",
                "status": "Pending",
            },
        ]

    def run(self) -> List[AgentObservation]:
        """Entry point for the UIUXAgent automation cycle."""
        observations = []
        for row in self.task_rows():
            if row['task_id'] == "UI-02" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Experience Design: Implemented Family-Centric Pre-registration UI and updated Seva Checkout flow.",
                    next_actions=["Proceed to UI-03: Payment wireframes"],
                    artifacts=["app/profile/family/page.tsx", "app/temples/[id]/book/page.tsx"]
                ))
            else:
                observations.append(AgentObservation(
                    status="success",
                    summary=f"UI/UX task identified: {row['task_name']}",
                    next_actions=[f"Execute {row['process']} validation"],
                    artifacts=[]
                ))
        return observations
