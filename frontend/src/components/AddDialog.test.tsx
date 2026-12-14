import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ValidationError } from "../api";
import { AddDialog, type Field } from "./AddDialog";

const fields: Field[] = [
  { name: "name", label: "Name", required: true },
  { name: "industry", label: "Industry" },
];

function setup(onSave = vi.fn().mockResolvedValue(undefined)) {
  const onClose = vi.fn();
  render(<AddDialog title="Add organization" fields={fields} open onClose={onClose} onSave={onSave} />);
  return { onSave, onClose, user: userEvent.setup() };
}

describe("AddDialog", () => {
  it("shows an error under an empty name and does not call the API", async () => {
    const { onSave, user } = setup();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("treats a name of only spaces as empty", async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText("Name"), "   ");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("saves the values and closes", async () => {
    const { onSave, onClose, user } = setup();
    await user.type(screen.getByLabelText("Name"), "Acme");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith({ name: "Acme", industry: "" });
    expect(onClose).toHaveBeenCalled();
  });

  it("shows the API's field errors under the field and stays open", async () => {
    const { onClose, user } = setup(vi.fn().mockRejectedValue(new ValidationError({ name: "Name is taken" })));
    await user.type(screen.getByLabelText("Name"), "Acme");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Name is taken")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes on Cancel", async () => {
    const { onClose, user } = setup();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });
});
