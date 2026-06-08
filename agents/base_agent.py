"""Base class and standardized observation model for Redesigned-Utsav agents."""

import traceback
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


@dataclass
class AgentObservation:
    """Standardized result of an agent task or execution cycle."""
    status: str  # 'success', 'warning', 'error'
    summary: str
    next_actions: List[str] = field(default_factory=list)
    artifacts: List[str] = field(default_factory=list)
    error_details: Optional[str] = None


@dataclass
class BaseAgent:
    """Base class for all Phase 1 subagents."""
    name: str = "BaseAgent"
    description: str = "Base class for agent implementation."

    def run(self) -> List[AgentObservation]:
        """
        Main execution loop for the agent.
        Should be overridden by subclasses.
        Returns a list of AgentObservation objects.
        """
        # Default behavior: wrap task_rows in success observations
        observations = []
        if hasattr(self, 'task_rows'):
            for row in self.task_rows():
                observations.append(AgentObservation(
                    status="success",
                    summary=f"Identified task: {row['task_name']}",
                    next_actions=[f"Proceed with {row['process']} work"],
                    artifacts=[]
                ))
        return observations

    def execute_with_error_handling(self, task_func, *args, **kwargs) -> AgentObservation:
        """
        Executes a task function with centralized error handling.
        Returns a standardized AgentObservation even on failure.
        """
        try:
            return task_func(*args, **kwargs)
        except Exception as exc:
            return AgentObservation(
                status="error",
                summary=f"Task failed: {str(exc)}",
                next_actions=["Review logs", "Check dependencies", "Retry execution"],
                artifacts=[],
                error_details=traceback.format_exc()
            )

    def task_rows(self) -> List[Dict[str, str]]:
        """Placeholder for task list generation."""
        return []
