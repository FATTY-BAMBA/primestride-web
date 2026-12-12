import type { ProductStory } from "@/content/product-stories";

type Props = {
  steps: ProductStory["steps"];
  active: number;
  onChange: (index: number) => void;
};

export default function ProductJourney({ steps, active, onChange }: Props) {
  return (
    <div className="pd-steps">
      {steps.map(({ label }, index) => (
        <button key={label} type="button" onClick={() => onChange(index)}
          aria-pressed={active === index} aria-controls="product-example">
          <span aria-hidden="true">0{index + 1}</span>{label}
        </button>
      ))}
    </div>
  );
}
