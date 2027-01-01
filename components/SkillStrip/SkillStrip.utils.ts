import type { IconType } from "react-icons";
import { FaAws, FaMicrosoft, FaRobot, FaMagnifyingGlass, FaSliders } from "react-icons/fa6";
import {
  SiDocker, SiFastapi, SiHuggingface, SiJenkins, SiKubernetes, SiLangchain,
  SiLanggraph, SiMlflow, SiPostgresql, SiPython,
} from "react-icons/si";

export const ICONS: Record<string, IconType> = {
  "AI Agents": FaRobot,
  RAG: FaMagnifyingGlass,
  "Fine-tuning": FaSliders,
  LangChain: SiLangchain,
  LangGraph: SiLanggraph,
  "Hugging Face": SiHuggingface,
  Python: SiPython,
  FastAPI: SiFastapi,
  PostgreSQL: SiPostgresql,
  AWS: FaAws,
  Azure: FaMicrosoft,
  Kubernetes: SiKubernetes,
  Docker: SiDocker,
  Jenkins: SiJenkins,
  MLflow: SiMlflow,
};
