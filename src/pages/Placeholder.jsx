import { BackLink, EmptyState } from '../components/Blocks.jsx';
export default function Placeholder({ title }) {
  return (
    <div className="page">
      <BackLink to="/" />
      <h1>{title}</h1>
      <EmptyState title="Not built yet" message={`The ${title} screen is designed in Figma and will be added to the app soon.`} actionLabel="Back to Home" to="/" />
    </div>
  );
}
