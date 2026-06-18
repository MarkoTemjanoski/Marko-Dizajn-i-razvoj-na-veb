import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Reservation, TableArea } from '../types';
import { getSuggestedTimeSlots, hasAvailability } from '../utils/availability';
import { getLocalDateValue } from '../utils/date';

type ReservationFormProps = {
  reservations: Reservation[];
  tableAreas: TableArea[];
  onCreateReservation: (reservation: Reservation) => void;
};

type FormValues = {
  customerName: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  seatingArea: string;
};

type FormErrors = Partial<Record<keyof FormValues | 'availability', string>>;

const initialValues: FormValues = {
  customerName: '',
  phone: '',
  date: '',
  time: '',
  guests: '2',
  seatingArea: 'Indoor',
};

function createReservationId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `res-${Date.now()}`;
}

export function ReservationForm({
  reservations,
  tableAreas,
  onCreateReservation,
}: ReservationFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [suggestedSlots, setSuggestedSlots] = useState<string[]>([]);

  const selectedTableArea = tableAreas.find((area) => area.name === values.seatingArea);

  function updateField(field: keyof FormValues, value: string) {
    setValues((currentValues) => ({ ...currentValues, [field]: value }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
      availability: undefined,
    }));
    setSuccessMessage('');
    setSuggestedSlots([]);
  }

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};
    const trimmedName = values.customerName.trim();
    const trimmedPhone = values.phone.trim();
    const guestCount = Number(values.guests);
    const today = getLocalDateValue();

    if (!trimmedName) {
      nextErrors.customerName = 'Full name is required.';
    }

    if (!trimmedPhone) {
      nextErrors.phone = 'Phone number is required.';
    }

    if (!values.date) {
      nextErrors.date = 'Date is required.';
    } else if (values.date < today) {
      nextErrors.date = 'Date cannot be in the past.';
    }

    if (!values.time) {
      nextErrors.time = 'Time is required.';
    }

    if (!values.guests) {
      nextErrors.guests = 'Number of guests is required.';
    } else if (!Number.isInteger(guestCount) || guestCount < 1) {
      nextErrors.guests = 'Guests must be at least 1.';
    } else if (selectedTableArea && guestCount > selectedTableArea.capacity) {
      nextErrors.guests = `Guests cannot exceed ${selectedTableArea.capacity} for ${selectedTableArea.name}.`;
    }

    if (!values.seatingArea) {
      nextErrors.seatingArea = 'Seating area is required.';
    }

    if (
      selectedTableArea &&
      values.date &&
      values.time &&
      Number.isInteger(guestCount) &&
      guestCount >= 1 &&
      guestCount <= selectedTableArea.capacity &&
      !nextErrors.date
    ) {
      const isAvailable = hasAvailability(
        reservations,
        selectedTableArea,
        values.date,
        values.time,
        guestCount,
      );

      if (!isAvailable) {
        nextErrors.availability =
          'That seating area is already reserved around this time. Please choose another slot.';
        setSuggestedSlots(
          getSuggestedTimeSlots(
            reservations,
            selectedTableArea,
            values.date,
            values.time,
            guestCount,
          ),
        );
      }
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !selectedTableArea) {
      return;
    }

    const now = new Date().toISOString();
    const reservation: Reservation = {
      id: createReservationId(),
      customerName: values.customerName.trim(),
      phone: values.phone.trim(),
      date: values.date,
      time: values.time,
      guests: Number(values.guests),
      seatingArea: selectedTableArea.name,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    onCreateReservation(reservation);
    setValues(initialValues);
    setErrors({});
    setSuggestedSlots([]);
    setSuccessMessage('Your reservation request was received and is pending staff review.');
  }

  return (
    <section className="panel reservation-form-panel" aria-labelledby="reservation-form-title">
      <div className="panel-header">
        <div>
          <p className="section-label">Customer request</p>
          <h3 id="reservation-form-title">Create reservation</h3>
        </div>
      </div>

      <form className="reservation-form" onSubmit={handleSubmit} noValidate>
        {successMessage ? <p className="form-message form-message--success">{successMessage}</p> : null}
        {errors.availability ? (
          <div className="form-message form-message--error">
            <p>{errors.availability}</p>
            {suggestedSlots.length > 0 ? (
              <p>Available nearby: {suggestedSlots.join(', ')}</p>
            ) : (
              <p>No nearby slots are open for that date. Try a different day or seating area.</p>
            )}
          </div>
        ) : null}

        <div className="form-grid">
          <label className="field">
            <span>Full name</span>
            <input
              type="text"
              value={values.customerName}
              onChange={(event) => updateField('customerName', event.target.value)}
              aria-invalid={Boolean(errors.customerName)}
            />
            {errors.customerName ? <small>{errors.customerName}</small> : null}
          </label>

          <label className="field">
            <span>Phone number</span>
            <input
              type="tel"
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone ? <small>{errors.phone}</small> : null}
          </label>

          <label className="field">
            <span>Date</span>
            <input
              type="date"
              min={getLocalDateValue()}
              value={values.date}
              onChange={(event) => updateField('date', event.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
            {errors.date ? <small>{errors.date}</small> : null}
          </label>

          <label className="field">
            <span>Time</span>
            <input
              type="time"
              value={values.time}
              onChange={(event) => updateField('time', event.target.value)}
              aria-invalid={Boolean(errors.time)}
            />
            {errors.time ? <small>{errors.time}</small> : null}
          </label>

          <label className="field">
            <span>Number of guests</span>
            <input
              type="number"
              min="1"
              value={values.guests}
              onChange={(event) => updateField('guests', event.target.value)}
              aria-invalid={Boolean(errors.guests)}
            />
            {errors.guests ? <small>{errors.guests}</small> : null}
          </label>

          <label className="field">
            <span>Seating area</span>
            <select
              value={values.seatingArea}
              onChange={(event) => updateField('seatingArea', event.target.value)}
              aria-invalid={Boolean(errors.seatingArea)}
            >
              {tableAreas.map((area) => (
                <option key={area.id} value={area.name}>
                  {area.name} ({area.capacity})
                </option>
              ))}
            </select>
            {errors.seatingArea ? <small>{errors.seatingArea}</small> : null}
          </label>
        </div>

        <button type="submit">Submit reservation request</button>
      </form>
    </section>
  );
}
