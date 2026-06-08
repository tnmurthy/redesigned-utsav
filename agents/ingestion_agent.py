"""Phase 1 subagent for content ingestion and OCR workflows."""

from dataclasses import dataclass
from typing import List, Dict
from agents.base_agent import BaseAgent, AgentObservation


@dataclass
class IngestionAgent(BaseAgent):
    name: str = "IngestionAgent"
    description: str = (
        "Handles content ingestion, OCR processing, and extraction of temple posters."
    )

    def initial_tasks(self) -> List[str]:
        return [
            "Define schema for ingested assets and extraction metadata",
            "Implement local Zero-Cost OCR (EasyOCR) on background workers",
            "Build Canonical Database for standard Events and Sevas",
            "Implement Fuzzy/Vector matching engine to map OCR to Canonical DB",
            "Design admin review UI for validating OCR matches",
            "Build continuous learning feedback loop to improve matching from Admin corrections",
            "Validate extracted dates and prices using Regex/Lightweight parsing",
            "Map approved extractions to the official temple catalog",
            "Establish quality scores and confidence thresholds for extractions",
            "Document ingestion APIs and processing lifecycle",
            "Build test cases for various poster layouts and formats",
            "Plan storage lifecycle for processed images (Supabase S3)",
        ]

    def task_rows(self) -> List[dict[str, str]]:
        workflow_id = "WF-IG-01"
        return [
            {
                "task_id": "IG-01",
                "task_name": "Define schema for ingested assets and extraction metadata",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Architecture",
                "status": "Completed",
            },
            {
                "task_id": "IG-02",
                "task_name": "Implement local Zero-Cost OCR (EasyOCR) on workers",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Image processing",
                "status": "Pending",
            },
            {
                "task_id": "IG-03",
                "task_name": "Build Canonical Database for standard Events and Sevas",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Data modeling",
                "status": "Pending",
            },
            {
                "task_id": "IG-04",
                "task_name": "Implement Fuzzy/Vector matching engine for OCR",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "AI/ML",
                "status": "Pending",
            },
            {
                "task_id": "IG-05",
                "task_name": "Design admin review UI for validating OCR matches",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "UX/UI",
                "status": "Completed",
            },
            {
                "task_id": "IG-06",
                "task_name": "Build continuous learning feedback loop from Admin corrections",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "AI Governance",
                "status": "Pending",
            },
            {
                "task_id": "IG-07",
                "task_name": "Validate extracted dates and prices using Regex",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Data extraction",
                "status": "Pending",
            },
            {
                "task_id": "IG-08",
                "task_name": "Map approved extractions to the official temple catalog",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Integration",
                "status": "Pending",
            },
            {
                "task_id": "IG-09",
                "task_name": "Establish quality scores and confidence thresholds",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "AI Governance",
                "status": "Pending",
            },
            {
                "task_id": "IG-10",
                "task_name": "Document ingestion APIs and processing lifecycle",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Documentation",
                "status": "Pending",
            },
            {
                "task_id": "IG-11",
                "task_name": "Build test cases for various poster layouts",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Quality",
                "status": "Completed",
            },
            {
                "task_id": "IG-12",
                "task_name": "Plan storage lifecycle for processed images",
                "workflow": self.name,
                "workflow_id": workflow_id,
                "process": "Infrastructure",
                "status": "Completed",
            },
        ]

    def run(self) -> List[AgentObservation]:
        """Entry point for the IngestionAgent automation cycle."""
        observations = []
        for row in self.task_rows():
            if row['task_id'] == "IG-01" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Ingestion Schema: IngestedAsset, IngestedEvent, and IngestedSeva models are implemented.",
                    next_actions=["Proceed to IG-02: OCR implementation"],
                    artifacts=["ingestion/models.py"]
                ))
            elif row['task_id'] == "IG-05" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Admin Review Flow: The 'apply' action in IngestedAssetViewSet handles the review-to-catalog workflow.",
                    next_actions=["Integrate with Feedback Dashboard"],
                    artifacts=["ingestion/views.py"]
                ))
            elif row['task_id'] == "IG-12" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Infrastructure: Supabase/S3 storage lifecycle rules (archive after 90 days) are defined for assets.",
                    next_actions=["Validate implementation"],
                    artifacts=["utsav/settings.py"]
                ))
            elif row['task_id'] == "IG-11" and row['status'] == "Completed":
                observations.append(AgentObservation(
                    status="success",
                    summary="Quality: Foundational mock testing suite for ingestion workflow implemented.",
                    next_actions=["Expand tests for fuzzy matching"],
                    artifacts=["ingestion/tests.py"]
                ))
            else:
                observations.append(AgentObservation(
                    status="success",
                    summary=f"Ingestion task identified: {row['task_name']}",
                    next_actions=[f"Execute {row['process']} validation"],
                    artifacts=[]
                ))
        return observations
