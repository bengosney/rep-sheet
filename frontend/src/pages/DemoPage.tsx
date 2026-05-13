import { useState } from "react";
import {
  Button,
  Input,
  Textarea,
  Checkbox,
  Listbox,
  Combobox,
  RadioGroup,
  Switch,
  Dialog,
  Disclosure,
  Popover,
  Menu,
  Tabs,
  Transition,
  Field,
  Label,
  Description,
  Fieldset,
  Legend,
  CloseButton,
} from "@/components/ui";
import { TrashIcon, PlusIcon } from "@/components/Icon";

const EXERCISES = [
  { id: 1, name: "Bench Press", muscles: "Chest • Triceps" },
  { id: 2, name: "Squat", muscles: "Quads • Glutes" },
  { id: 3, name: "Deadlift", muscles: "Hamstrings • Back" },
  { id: 4, name: "Overhead Press", muscles: "Shoulders • Triceps" },
  { id: 5, name: "Pull-up", muscles: "Lats • Biceps" },
  { id: 6, name: "Row", muscles: "Back • Biceps" },
];

const MUSCLE_GROUPS = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms"];

const UNITS = [
  { value: "kg", label: "Kilograms (kg)" },
  { value: "lb", label: "Pounds (lb)" },
];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginBottom: "40px" }}>
      <div
        style={{
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "1.5px",
          textTransform: "uppercase",
          color: "var(--text-muted)",
          borderBottom: "1px solid var(--border)",
          paddingBottom: "8px",
          marginBottom: "20px",
        }}
      >
        {title}
      </div>
      {children}
    </section>
  );
}

function Row({
  children,
  gap = 8,
}: {
  children: React.ReactNode;
  gap?: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap,
        alignItems: "center",
        marginBottom: "12px",
      }}
    >
      {children}
    </div>
  );
}

export function DemoPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transitionVisible, setTransitionVisible] = useState(true);
  const [checkboxA, setCheckboxA] = useState(false);
  const [checkboxB, setCheckboxB] = useState(true);
  const [switchOn, setSwitchOn] = useState(false);
  const [muscleFilter, setMuscleFilter] = useState("All");
  const [selectedUnit, setSelectedUnit] = useState(UNITS[0]!);
  const [fieldsetUnit, setFieldsetUnit] = useState(UNITS[0]!);
  const [selectedExercise, setSelectedExercise] = useState<
    (typeof EXERCISES)[0] | null
  >(null);
  const [comboQuery, setComboQuery] = useState("");
  const [inputValue, setInputValue] = useState("");

  const filteredExercises = EXERCISES.filter((e) =>
    e.name.toLowerCase().includes(comboQuery.toLowerCase()),
  );

  return (
    <div style={{ padding: "24px 20px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ marginBottom: "32px" }}>
        <div
          style={{
            fontSize: "32px",
            fontWeight: 900,
            letterSpacing: "-1.5px",
            textTransform: "uppercase",
            color: "var(--accent)",
          }}
        >
          Components
        </div>
        <div
          style={{
            fontSize: "14px",
            color: "var(--text-muted)",
            marginTop: "4px",
          }}
        >
          UI primitive library
        </div>
      </div>

      {/* Button */}
      <Section title="Button">
        <Row>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </Row>
        <Row>
          <Button variant="primary" size="sm">
            Small
          </Button>
          <Button variant="primary" size="md">
            Medium
          </Button>
          <Button variant="primary" size="lg">
            Large
          </Button>
        </Row>
        <Row>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </Row>
        <Button variant="primary" full>
          Full Width
        </Button>
      </Section>

      {/* Input */}
      <Section title="Input">
        <div style={{ marginBottom: "12px" }}>
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>
        <Input
          label="Weight"
          type="number"
          placeholder="0"
          error="Must be greater than 0"
        />
      </Section>

      {/* Listbox */}
      <Section title="Listbox">
        <Field>
          <Label>Units</Label>
          <Description style={{ marginBottom: "8px" }}>
            Fully custom dropdown — keyboard navigable, fully styled
          </Description>
          <Listbox
            value={selectedUnit}
            onChange={setSelectedUnit}
            options={UNITS}
            displayValue={(u) => u.label}
            by="value"
          />
        </Field>
      </Section>

      {/* Combobox */}
      <Section title="Combobox">
        <Field>
          <Label>Exercise Search</Label>
          <Combobox
            options={filteredExercises}
            value={selectedExercise}
            onChange={setSelectedExercise}
            displayValue={(e) => e?.name ?? ""}
            subValue={(e) => e.muscles}
            query={comboQuery}
            onQueryChange={setComboQuery}
            placeholder="Search exercises…"
            by="id"
          />
        </Field>
        {selectedExercise && (
          <div
            style={{
              fontSize: "12px",
              color: "var(--accent)",
              marginTop: "8px",
            }}
          >
            Selected: {selectedExercise.name}
          </div>
        )}
      </Section>

      {/* RadioGroup */}
      <Section title="RadioGroup">
        <Field>
          <Label>Muscle Group</Label>
          <div
            style={{
              overflowX: "auto",
              paddingBottom: "4px",
              marginTop: "8px",
            }}
          >
            <RadioGroup
              value={muscleFilter}
              onChange={setMuscleFilter}
              options={MUSCLE_GROUPS.map((g) => ({ value: g, label: g }))}
            />
          </div>
        </Field>
      </Section>

      {/* Checkbox */}
      <Section title="Checkbox">
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <Checkbox
            checked={checkboxA}
            onChange={setCheckboxA}
            label="Track bodyweight exercises"
          />
          <Checkbox
            checked={checkboxB}
            onChange={setCheckboxB}
            label="Show rest timer"
          />
          <Checkbox
            checked={false}
            onChange={() => {}}
            label="Disabled"
            disabled
          />
        </div>
      </Section>

      {/* Textarea */}
      <Section title="Textarea">
        <Textarea label="Workout Notes" placeholder="How did it feel today?" />
      </Section>

      {/* Switch */}
      <Section title="Switch">
        <Switch
          checked={switchOn}
          onChange={setSwitchOn}
          label={switchOn ? "Notifications on" : "Notifications off"}
        />
      </Section>

      {/* Dialog */}
      <Section title="Dialog">
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          Open Dialog
        </Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Select Exercise"
        >
          <div style={{ padding: "12px 20px 0" }}>
            <Combobox
              options={filteredExercises}
              value={selectedExercise}
              onChange={(ex) => {
                setSelectedExercise(ex);
                setDialogOpen(false);
              }}
              displayValue={(e) => e?.name ?? ""}
              subValue={(e) => e.muscles}
              query={comboQuery}
              onQueryChange={setComboQuery}
              placeholder="Search exercises…"
              by="id"
            />
          </div>
        </Dialog>
      </Section>

      {/* Disclosure */}
      <Section title="Disclosure">
        <Disclosure title="Exercise Notes">
          <p
            style={{
              fontSize: "14px",
              color: "var(--text-muted)",
              lineHeight: 1.6,
            }}
          >
            Keep your back flat, core braced. Drive through the heels on the
            concentric phase.
          </p>
        </Disclosure>
      </Section>

      {/* Popover */}
      <Section title="Popover">
        <Popover
          trigger={<Button variant="secondary">Open Popover</Button>}
          anchor="bottom start"
        >
          <div
            style={{
              fontSize: "14px",
              color: "var(--text-muted)",
              lineHeight: 1.6,
            }}
          >
            <div
              style={{
                fontWeight: 700,
                color: "var(--text)",
                marginBottom: "8px",
              }}
            >
              Rest Timer
            </div>
            <p>Rest 90–120s between heavy compound sets.</p>
          </div>
        </Popover>
      </Section>

      {/* Menu */}
      <Section title="Menu">
        <Menu
          trigger={<Button variant="secondary">Actions ▾</Button>}
          items={[
            { label: "Edit workout", onClick: () => {} },
            { label: "Duplicate", onClick: () => {} },
            {
              label: "Delete",
              onClick: () => {},
              danger: true,
              icon: <TrashIcon />,
            },
          ]}
        />
      </Section>

      {/* Tabs */}
      <Section title="Tabs">
        <Tabs
          tabs={[
            {
              label: "Overview",
              content: (
                <div style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                  Weekly summary and stats go here.
                </div>
              ),
            },
            {
              label: "History",
              content: (
                <div style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                  Past workout history goes here.
                </div>
              ),
            },
            {
              label: "PRs",
              content: (
                <div style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                  Personal records go here.
                </div>
              ),
            },
          ]}
        />
      </Section>

      {/* Transition */}
      <Section title="Transition">
        <Row>
          <Button
            variant="secondary"
            onClick={() => setTransitionVisible((v) => !v)}
          >
            {transitionVisible ? "Hide" : "Show"}
          </Button>
        </Row>
        <Transition show={transitionVisible}>
          <div
            style={{
              padding: "16px",
              background: "var(--surface-1)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              fontSize: "14px",
              color: "var(--text-muted)",
              transition: "opacity 0.2s, transform 0.2s",
            }}
            className="transition-box"
          >
            This panel fades and slides in/out
          </div>
        </Transition>
      </Section>

      {/* CloseButton */}
      <Section title="CloseButton">
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          Open Dialog with CloseButton
        </Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="CloseButton Demo"
        >
          <div
            style={{
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              CloseButton automatically closes its parent Dialog or Popover — no
              onClick needed.
            </p>
            <CloseButton as={Button} variant="primary" full>
              Close
            </CloseButton>
          </div>
        </Dialog>
      </Section>

      {/* Fieldset */}
      <Section title="Fieldset / Field">
        <Fieldset>
          <Legend>Account Settings</Legend>
          <Field>
            <Label>Display Name</Label>
            <Input type="text" placeholder="Your name" />
          </Field>
          <Field>
            <Label>Units</Label>
            <Description>Used for all weight inputs</Description>
            <Listbox
              value={fieldsetUnit}
              onChange={setFieldsetUnit}
              options={UNITS}
              displayValue={(u) => u.label}
              by="value"
            />
          </Field>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button variant="primary">
              <PlusIcon />
              Save
            </Button>
          </div>
        </Fieldset>
      </Section>
    </div>
  );
}
