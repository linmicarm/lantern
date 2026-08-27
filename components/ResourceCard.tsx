// components/ResourceCard.tsx — presentational SERVER component.

type ResourceForCard = {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string;
  createdAt: Date;
  uploader: { displayName: string | null };
};

export function ResourceCard({ resource }: { resource: ResourceForCard }) {
  const who = resource.uploader.displayName ?? "Someone";
  return (
    <article className="resource-card">
      <span className="resource-icon" aria-hidden>📎</span>
      <div className="resource-body">
        <a className="resource-title" href={resource.fileUrl} target="_blank" rel="noopener noreferrer">
          {resource.title}
        </a>
        {resource.description && <p className="resource-desc">{resource.description}</p>}
        <p className="resource-meta">Shared by {who}</p>
      </div>
      <a className="lantern-btn resource-dl" href={resource.fileUrl} target="_blank" rel="noopener noreferrer">
        Open
      </a>
    </article>
  );
}
