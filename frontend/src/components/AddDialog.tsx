import { useEffect, useRef, useState, type FormEvent } from "react";
import { ValidationError, type FieldErrors } from "../api";

export interface Field {
  name: string;
  label: string;
  type?: "text" | "email" | "url" | "number" | "date" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
  /** For a select: the label of the empty choice, if one is allowed. */
  placeholder?: string;
  initial?: string;
}

interface Props {
  title: string;
  fields: Field[];
  open: boolean;
  onClose: () => void;
  /** Sends the values to the API. May throw ValidationError with field messages. */
  onSave: (values: Record<string, string>) => Promise<void>;
}

const initialValues = (fields: Field[]) =>
  Object.fromEntries(fields.map((f) => [f.name, f.initial ?? ""]));

export function AddDialog({ title, fields, open, onClose, onSave }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<Record<string, string>>(() => initialValues(fields));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      setValues(initialValues(fields));
      setErrors({});
      element.showModal();
    } else if (!open && element.open) {
      element.close();
    }
    // Reset only when the dialog opens, not when the field list changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const missing: FieldErrors = {};
    for (const field of fields) {
      if (field.required && !values[field.name]?.trim()) missing[field.name] = `${field.label} is required`;
    }
    setErrors(missing);
    if (Object.keys(missing).length > 0) return;

    setSaving(true);
    try {
      await onSave(values);
      onClose();
    } catch (error) {
      setErrors(error instanceof ValidationError ? error.fields : { form: "Could not save. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  const fieldErrorsShown = new Set(fields.map((f) => f.name));
  const otherErrors = Object.entries(errors).filter(([name]) => !fieldErrorsShown.has(name));

  return (
    <dialog ref={dialog} className="add" onClose={onClose} aria-labelledby="add-title">
      <form onSubmit={submit} noValidate>
        <h2 id="add-title">{title}</h2>
        {otherErrors.map(([name, message]) => (
          <p key={name} className="form-error" role="alert">{message}</p>
        ))}
        {fields.map((field) => {
          const id = `field-${field.name}`;
          const error = errors[field.name];
          const common = {
            id,
            name: field.name,
            value: values[field.name] ?? "",
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `${id}-error` : undefined,
            onChange: (e: { target: { value: string } }) =>
              setValues((v) => ({ ...v, [field.name]: e.target.value })),
          };
          return (
            <div key={field.name} className={`field${error ? " invalid" : ""}`}>
              <label htmlFor={id}>
                {field.label}
                {!field.required && <span className="optional"> (optional)</span>}
              </label>
              {field.type === "select" ? (
                <select {...common}>
                  {field.placeholder !== undefined && <option value="">{field.placeholder}</option>}
                  {field.options?.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : (
                <input {...common} type={field.type ?? "text"} min={field.type === "number" ? 0 : undefined} step={field.type === "number" ? 1 : undefined} />
              )}
              {error && <p id={`${id}-error`} className="error">{error}</p>}
            </div>
          );
        })}
        <div className="actions">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
