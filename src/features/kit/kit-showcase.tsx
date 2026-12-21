"use client";

import { CalendarX, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Alert from "@/components/ui/alert";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import ButtonLink from "@/components/ui/button-link";
import Calendar from "@/components/ui/calendar";
import Card from "@/components/ui/card";
import ChoiceChip from "@/components/ui/choice-chip";
import Dialog from "@/components/ui/dialog";
import EmptyState from "@/components/ui/empty-state";
import Field from "@/components/ui/field";
import Input from "@/components/ui/input";
import Menu, { menuItemStyles } from "@/components/ui/menu";
import OptionCard from "@/components/ui/option-card";
import Select from "@/components/ui/select";
import Skeleton from "@/components/ui/skeleton";
import Spinner from "@/components/ui/spinner";
import Stepper from "@/components/ui/stepper";
import Tabs from "@/components/ui/tabs";
import Textarea from "@/components/ui/textarea";
import ThemeToggle from "@/components/ui/theme-toggle";
import KitSection from "./kit-section";

const variants = ["primary", "accent", "secondary", "ghost", "danger"] as const;

const sizes = ["sm", "md", "lg"] as const;

const tones = ["neutral", "accent", "success", "warning", "danger", "info"] as const;

const slots = ["10:00", "10:45", "11:30", "12:15", "13:00", "13:45"];

export default function KitShowcase() {
  const [option, setOption] = useState("classic");
  const [slot, setSlot] = useState("11:30");
  const [date, setDate] = useState<string>();
  const [dialogOpen, setDialogOpen] = useState(false);

  const isMonday = (value: string) => new Date(`${value}T12:00:00`).getDay() === 1;

  const handleOpenDialog = () => setDialogOpen(true);

  const handleCloseDialog = () => setDialogOpen(false);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">UI kit</h1>
          <p className="text-sm text-muted">
            Development only. Every component, variant and state.
          </p>
        </div>
        <ThemeToggle />
      </div>
      <KitSection title="Colors">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            "bg-background",
            "bg-surface",
            "bg-surface-muted",
            "bg-primary",
            "bg-accent",
            "bg-accent-soft",
            "bg-success",
            "bg-warning",
            "bg-danger",
            "bg-info",
            "bg-border",
            "bg-border-strong"
          ].map((color) => (
            <div key={color} className="space-y-1.5">
              <div className={`h-12 rounded-lg border border-border ${color}`} />
              <p className="font-mono text-xs text-muted">{color}</p>
            </div>
          ))}
        </div>
      </KitSection>
      <KitSection title="Typography">
        <p className="font-display text-5xl font-semibold tracking-tight">Display heading</p>
        <p className="font-display text-2xl font-semibold">Section heading</p>
        <p>Body text in Inter. The quick brown fox jumps over the lazy dog.</p>
        <p className="text-sm text-muted">Muted helper text.</p>
      </KitSection>
      <KitSection title="Button">
        {sizes.map((size) => (
          <div key={size} className="flex flex-wrap items-center gap-2">
            {variants.map((variant) => (
              <Button key={variant} variant={variant} size={size}>
                {variant}
              </Button>
            ))}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" size="icon" aria-label="Add">
            <Plus aria-hidden className="size-4" />
          </Button>
          <ButtonLink href="/kit" variant="secondary">
            Button link
          </ButtonLink>
          <Button fullWidth variant="accent">
            Full width
          </Button>
        </div>
      </KitSection>
      <KitSection title="Form controls">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="kit-name" hint="As it should appear on the booking.">
            <Input id="kit-name" placeholder="Alex Carter" />
          </Field>
          <Field label="Email" htmlFor="kit-email" error="Enter a valid email address.">
            <Input id="kit-email" invalid defaultValue="alex@" aria-describedby="kit-email-error" />
          </Field>
          <Field label="Barber" htmlFor="kit-select">
            <Select id="kit-select" defaultValue="any">
              <option value="any">Any barber</option>
              <option value="marcus">Marcus Hale</option>
            </Select>
          </Field>
          <Field label="Disabled" htmlFor="kit-disabled">
            <Input id="kit-disabled" disabled defaultValue="Read only value" />
          </Field>
          <Field label="Select invalid" htmlFor="kit-select-invalid" error="Choose a barber.">
            <Select id="kit-select-invalid" invalid defaultValue="">
              <option value="" disabled>
                Choose…
              </option>
            </Select>
          </Field>
          <Field label="Select disabled" htmlFor="kit-select-disabled">
            <Select id="kit-select-disabled" disabled defaultValue="any">
              <option value="any">Any barber</option>
            </Select>
          </Field>
          <Field
            label="Textarea invalid"
            htmlFor="kit-notes-invalid"
            error="Keep it under 500 characters."
          >
            <Textarea id="kit-notes-invalid" invalid defaultValue="Too long…" />
          </Field>
          <Field label="Textarea disabled" htmlFor="kit-notes-disabled">
            <Textarea id="kit-notes-disabled" disabled defaultValue="Read only notes" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes" htmlFor="kit-notes">
              <Textarea id="kit-notes" placeholder="Anything your barber should know" />
            </Field>
          </div>
        </div>
      </KitSection>
      <KitSection title="Badge">
        <div className="flex flex-wrap gap-2">
          {tones.map((tone) => (
            <Badge key={tone} tone={tone}>
              {tone}
            </Badge>
          ))}
          {tones.map((tone) => (
            <Badge key={tone} tone={tone} dot>
              {tone}
            </Badge>
          ))}
        </div>
      </KitSection>
      <KitSection title="Alert">
        <div className="grid gap-3">
          <Alert tone="info" title="Slot held for 30 minutes">
            Complete the payment to confirm your booking.
          </Alert>
          <Alert tone="success" title="Booking confirmed" />
          <Alert tone="warning" title="Payment is processing">
            This page updates automatically.
          </Alert>
          <Alert tone="danger" title="This time was just taken">
            Please pick another slot.
          </Alert>
        </div>
      </KitSection>
      <KitSection title="Card, avatar, skeleton, spinner">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <div className="flex items-center gap-3">
              <Avatar name="Diego Ramos" size="sm" />
              <Avatar name="Diego Ramos" />
              <Avatar name="Diego Ramos" size="lg" />
            </div>
          </Card>
          <Card padded={false} className="p-2 text-sm text-muted">
            Card without padding
          </Card>
          <Card className="space-y-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <div className="flex items-center gap-2 text-sm text-muted">
              <Spinner /> Loading…
            </div>
          </Card>
        </div>
      </KitSection>
      <KitSection title="Option card">
        <fieldset className="grid gap-3">
          <legend className="sr-only">Service</legend>
          <OptionCard
            name="kit-option"
            value="classic"
            checked={option === "classic"}
            onChange={setOption}
            title="Classic Cut"
            description="45 min"
            meta={<span className="font-semibold">$40</span>}
          />
          <OptionCard
            name="kit-option"
            value="fade"
            checked={option === "fade"}
            onChange={setOption}
            title="Skin Fade"
            description="60 min"
            meta={<span className="font-semibold">$50</span>}
            media={<Avatar name="Marcus Hale" />}
          />
          <OptionCard
            name="kit-option"
            value="disabled"
            checked={false}
            onChange={setOption}
            title="Unavailable option"
            disabled
          />
        </fieldset>
      </KitSection>
      <KitSection title="Choice chip">
        <fieldset className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          <legend className="sr-only">Time</legend>
          {slots.map((value, index) => (
            <ChoiceChip
              key={value}
              name="kit-slot"
              value={value}
              checked={slot === value}
              onChange={setSlot}
              disabled={index === 4}
            >
              {value}
            </ChoiceChip>
          ))}
        </fieldset>
      </KitSection>
      <KitSection title="Calendar">
        <Calendar
          value={date}
          onChange={setDate}
          minDate="2027-01-04"
          maxDate="2027-02-03"
          isDateDisabled={isMonday}
        />
        <p className="text-sm text-muted">Selected: {date ?? "none"} (Mondays disabled)</p>
      </KitSection>
      <KitSection title="Stepper">
        <Stepper steps={["Service", "Barber", "Time", "Pay"]} current={0} />
        <Stepper steps={["Service", "Barber", "Time", "Pay"]} current={2} />
      </KitSection>
      <KitSection title="Tabs">
        <Tabs
          label="Bookings"
          active="/kit"
          items={[
            {
              href: "/kit",
              label: "Upcoming",
              count: 2
            },
            {
              href: "/kit?tab=past",
              label: "Past",
              count: 5
            }
          ]}
        />
      </KitSection>
      <KitSection title="Empty state">
        <EmptyState
          icon={CalendarX}
          title="No upcoming visits"
          description="When you book an appointment it will show up here."
          action={<ButtonLink href="/kit">Book now</ButtonLink>}
        />
      </KitSection>
      <KitSection title="Menu">
        <Menu label="Account menu" align="start" trigger={<Avatar name="Alex Carter" size="sm" />}>
          <p className="px-3 py-2 text-xs text-muted">alex@example.com</p>
          <a href="/kit" className={menuItemStyles}>
            My bookings
          </a>
          <button type="button" className={menuItemStyles}>
            Sign out
          </button>
        </Menu>
      </KitSection>
      <KitSection title="Dialog and toast">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleOpenDialog}>
            Open dialog
          </Button>
          <Button variant="secondary" onClick={() => toast.success("Booking confirmed")}>
            Success toast
          </Button>
          <Button variant="secondary" onClick={() => toast.error("Something went wrong")}>
            Error toast
          </Button>
        </div>
        <Dialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          title="Cancel this booking?"
          description="You will get a full refund to the original card."
          footer={
            <>
              <Button variant="secondary" onClick={handleCloseDialog}>
                Keep booking
              </Button>
              <Button variant="danger" onClick={handleCloseDialog}>
                Cancel and refund
              </Button>
            </>
          }
        />
      </KitSection>
    </div>
  );
}
