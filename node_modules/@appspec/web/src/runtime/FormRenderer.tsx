import type { DataField, DataModelEntity, FormComponent } from "@appspec/compiler";

function inputType(field: DataField): string {
  if (field.type === "number") {
    return "number";
  }
  if (field.type === "date") {
    return "date";
  }
  if (field.name.includes("email")) {
    return "email";
  }
  return "text";
}

export function FormRenderer({ component, entity }: { component?: FormComponent; entity?: DataModelEntity }) {
  if (!entity) {
    return <section className="runtime-block"><h3>Create Form</h3><p className="muted">Missing entity configuration.</p></section>;
  }

  const requestedFields = component?.fields.length ? component.fields : entity.fields.map((field) => field.name);
  const fields = entity.fields.filter((field) => requestedFields.includes(field.name) && !["id", "created_at"].includes(field.name));

  return (
    <section className="runtime-block">
      <div className="runtime-block-heading">
        <h3>Create {entity.name.replaceAll("_", " ")}</h3>
        <span>{fields.length} inputs</span>
      </div>
      <form className="runtime-form">
        {fields.map((field) => (
          <label key={field.name}>
            <span>{field.name.replaceAll("_", " ")}{field.required ? " *" : ""}</span>
            {field.type === "select" ? (
              <select defaultValue="">
                <option value="" disabled>Select option</option>
                {(field.options ?? ["active", "pending", "archived"]).map((option) => <option key={option}>{option}</option>)}
              </select>
            ) : (
              <input type={inputType(field)} placeholder={field.name.replaceAll("_", " ")} />
            )}
          </label>
        ))}
        <button type="button">Create record</button>
      </form>
    </section>
  );
}
