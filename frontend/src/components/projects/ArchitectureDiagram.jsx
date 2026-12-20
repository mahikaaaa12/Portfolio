import { ArrowRight, Cpu, Database, Globe, Layers, Server } from 'lucide-react';

const TONE_ICONS = {
  cyan: Globe,
  violet: Server,
  emerald: Cpu,
  amber: Database,
};

export default function ArchitectureDiagram({ architecture }) {
  if (!architecture || !architecture.stages?.length) return null;

  return (
    <section className="ui-card architecture-showcase" aria-label="System Architecture Diagram">
      <div className="architecture-head">
        <div className="architecture-title-row">
          <span className="case-study-icon" aria-hidden="true">
            <Layers size={17} />
          </span>
          <div>
            <h2>System Architecture</h2>
            {architecture.summary && (
              <p className="architecture-summary">{architecture.summary}</p>
            )}
          </div>
        </div>
      </div>

      <div className="architecture-flow" role="list">
        {architecture.stages.map((stage, index) => {
          const StageIcon = TONE_ICONS[stage.tone] || Layers;
          const hasNext = index < architecture.stages.length - 1;

          return (
            <div key={stage.id} className="architecture-step" role="listitem">
              <div className={`architecture-node architecture-node--${stage.tone || 'violet'}`}>
                <div className="architecture-node-head">
                  <span className="architecture-node-icon" aria-hidden="true">
                    <StageIcon size={15} />
                  </span>
                  <span className="architecture-layer-label">{stage.layer}</span>
                </div>
                <h3>{stage.title}</h3>
                {stage.items?.length > 0 && (
                  <ul className="architecture-items">
                    {stage.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              {hasNext && (
                <div className="architecture-connector" aria-hidden="true">
                  <ArrowRight size={16} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
