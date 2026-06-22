import type { DataModelEntity, TableComponent } from "@appspec/compiler";

function sampleValue(fieldName: string, index: number): string {
  if (fieldName === "id") {
    return `row_${index + 1}`;
  }
  if (fieldName.includes("email")) {
    return `user${index + 1}@example.com`;
  }
  if (fieldName.includes("status")) {
    return index % 2 === 0 ? "active" : "pending";
  }
  if (fieldName.includes("created_at") || fieldName === "date") {
    return "2026-06-22";
  }
  if (["amount", "price", "quantity", "total"].includes(fieldName)) {
    return String((index + 1) * 10);
  }
  return `${fieldName.replaceAll("_", " ")} ${index + 1}`;
}

export function TableRenderer({ component, entity }: { component?: TableComponent; entity?: DataModelEntity }) {
  if (!entity) {
    return <section className="runtime-block"><h3>Table Preview</h3><p className="muted">Missing entity configuration.</p></section>;
  }

  const columns = component?.columns.length ? component.columns : entity.fields.map((field) => field.name).slice(0, 5);
  const rows = [0, 1, 2].map((rowIndex) => columns.map((column) => sampleValue(column, rowIndex)));

  return (
    <section className="runtime-block">
      <div className="runtime-block-heading">
        <h3>{entity.name.replaceAll("_", " ")} table</h3>
        <span>{columns.length} columns</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => <th key={column}>{column.replaceAll("_", " ")}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((value, valueIndex) => <td key={`${rowIndex}-${valueIndex}`}>{value}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
