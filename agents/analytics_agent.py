"""Phase 1 subagent for analytics and reporting workflows."""

from dataclasses import dataclass
from typing import List, Dict
from agents.base_agent import BaseAgent, AgentObservation


@dataclass
class AnalyticsAgent(BaseAgent):
    name: str = "AnalyticsAgent"
    description: str = (
        "Aggregates booking, donation, and footfall data for reporting and dashboards."
    )

    def initial_tasks(self) -> List[str]:
        return [
            "Define core metrics and KPIs for temples and the platform",
            "Build data aggregation views for bookings and donation volume",
            "Design temple admin dashboards for real-time monitoring",
            "Implement platform-wide reports for operators and trust members",
            "Establish data privacy, anonymization, and GDPR/PII compliance",
            "Support export of reports in CSV, PDF, and Excel formats",
            "Configure automated weekly and monthly digest emails for admins",
            "Integrate analytics with inventory and capacity planning",
            "Add anomaly detection for fraud and unusual booking patterns",
            "Document analytics data models and report generation logic",
            "Build verification suite for data accuracy and reconciliation",
            "Plan integration with external data warehouses (BigQuery/ClickHouse)",
        ]

    def task_rows(self) -> List[dict[str, str]]:
        workflow_id = "WF-AN-01"
        return [
            {
                "task_id": "AN-01",
                "task_name": "Define core metrics and KPIs",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Strategy",
                "status": "Completed",
            },
            {
                "task_id": "AN-02",
                "task_name": "Build data aggregation views for bookings/donations",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Data engineering",
                "status": "Completed",
            },
            {
                "task_id": "AN-03",
                "task_name": "Design temple admin dashboards",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "UI/UX",
                "status": "Pending",
            },
            {
                "task_id": "AN-04",
                "task_name": "Implement platform-wide reports for operators",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Reporting",
                "status": "Pending",
            },
            {
                "task_id": "AN-05",
                "task_name": "Establish data privacy and PII compliance",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Governance",
                "status": "Pending",
            },
            {
                "task_id": "AN-06",
                "task_name": "Support export of reports in CSV/PDF formats",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Features",
                "status": "Pending",
            },
            {
                "task_id": "AN-07",
                "task_name": "Configure automated digest emails for admins",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Automation",
                "status": "Pending",
            },
            {
                "task_id": "AN-08",
                "task_name": "Integrate analytics with capacity planning",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Optimization",
                "status": "Pending",
            },
            {
                "task_id": "AN-09",
                "task_name": "Add anomaly detection for fraud/unusual patterns",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Security/ML",
                "status": "Pending",
            },
            {
                "task_id": "AN-10",
                "task_name": "Document analytics data models and logic",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Documentation",
                "status": "Pending",
            },
            {
                "task_id": "AN-11",
                "task_name": "Build verification suite for data accuracy",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Quality",
                "status": "Pending",
            },
            {
                "task_id": "AN-12",
                "task_name": "Plan integration with external data warehouses",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Architecture",
                "status": "Pending",
            },
        ]

    def run(self) -> List[AgentObservation]:
        """Entry point for the AnalyticsAgent automation cycle."""
        observations = []
        for row in self.task_rows():
            if row['task_id'] == "AN-01" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Strategy: Defined core KPIs (GMV, Seva Fulfillment, Footfall) for Temple Admin and Platform Operator dashboards.",
                    next_actions=["Proceed to AN-02: Build data aggregation views"],
                    artifacts=["docs/architecture/ANALYTICS-METRICS.md"]
                ))
            elif row['task_id'] == "AN-02" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Data Engineering: Implemented DashboardAnalyticsService with ORM queries for GMV, fulfillment rates, and top sevas.",
                    next_actions=["Proceed to AN-03: Design dashboards"],
                    artifacts=["analytics/services.py"]
                ))
            else:
                observations.append(AgentObservation(
                    status="success",
                    summary=f"Analytics task identified: {row['task_name']}",
                    next_actions=[f"Execute {row['process']} validation"],
                    artifacts=[]
                ))
        return observations
