import { TechnologyIcon } from "../../../components/Icon";
import { technologies } from "../../library/registry";

const words = (value: string) => value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function matchingTechnologies(label: string) {
  const phrase = ` ${words(label).join(" ")} `;
  return technologies.filter(({ label: name }) => phrase.includes(` ${words(name).join(" ")} `));
}

export function WorkflowTechnology({ label }: { label: string }) {
  return <span className="wf-technology">
    {matchingTechnologies(label).map(({ id }) => <TechnologyIcon key={id} technology={id} size={16} />)}
    {label}
  </span>;
}

export function WorkflowNodeLogos({ labels, size }: { labels: string[]; size: number }) {
  const icons = new Map(labels.flatMap(matchingTechnologies).map(item => [item.id, item]));
  return <span className="wf-node-logos">
    {[...icons.values()].map(({ id, label }) => <span key={id} title={label}><TechnologyIcon technology={id} size={size} /></span>)}
  </span>;
}
