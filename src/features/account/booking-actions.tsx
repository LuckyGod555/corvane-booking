"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/button";
import Dialog from "@/components/ui/dialog";
import { type BookingActionResult, cancelBooking, payBooking } from "@/features/payments/actions";

interface Props {
  bookingId: string;
  status: "pending" | "confirmed";
  canCancel: boolean;
}

export default function BookingActions({ bookingId, status, canCancel }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paying, startPaying] = useTransition();
  const [cancelling, startCancelling] = useTransition();

  const showResult = (result: BookingActionResult | undefined) => {
    if (result?.error) {
      toast.error(result.error);
    }

    if (result?.message) {
      toast.success(result.message);
    }
  };

  const handlePay = () => startPaying(async () => showResult(await payBooking(bookingId)));

  const handleOpenDialog = () => setDialogOpen(true);

  const handleCloseDialog = () => setDialogOpen(false);

  const handleCancel = () =>
    startCancelling(async () => {
      const result = await cancelBooking(bookingId);

      setDialogOpen(false);
      showResult(result);
    });

  return (
    <div className="flex flex-wrap gap-2">
      {status === "pending" && (
        <Button size="sm" variant="accent" loading={paying} onClick={handlePay}>
          Pay now
        </Button>
      )}
      {canCancel ? (
        <Button size="sm" variant="secondary" onClick={handleOpenDialog}>
          Cancel
        </Button>
      ) : (
        <span className="text-xs text-muted">Free cancellation has ended</span>
      )}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        title="Cancel this booking?"
        description={
          status === "confirmed"
            ? "The full amount will be refunded to your card. Refunds usually arrive in 5–10 business days."
            : "Your hold will be released and the time slot becomes free for others."
        }
        footer={
          <>
            <Button variant="secondary" onClick={handleCloseDialog}>
              Keep booking
            </Button>
            <Button variant="danger" loading={cancelling} onClick={handleCancel}>
              {status === "confirmed" ? "Cancel and refund" : "Cancel booking"}
            </Button>
          </>
        }
      />
    </div>
  );
}
