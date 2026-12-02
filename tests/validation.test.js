import test from "node:test";
import assert from "node:assert/strict";
import {
  InputError,
  normalizeAppointment,
  normalizeEventBooking,
  normalizeFeedback,
  normalizeMenu
} from "../lib/validation.js";

const appointmentPayload = {
  externalId: "chatbot-order-42",
  type: "massas",
  name: "Pizzaria Exemplo",
  phone: "11987654321",
  date: "2026-11-27",
  time: "14:30",
  street: "Rua Principal",
  number: "12",
  neighborhood: "Centro",
  discountType: "percent",
  discountValue: 10,
  deliveryFee: 4,
  pizzas: [
    { flavor: "Mussarela", category: "Tradicional", size: "Grande", quantity: 2, unitPrice: 25 },
    { flavor: "Calabresa", category: "Tradicional", size: "Média", quantity: 1, unitPrice: 50 }
  ]
};

test("normalizes a masses appointment and calculates totals on the server", () => {
  const appointment = normalizeAppointment(appointmentPayload);
  assert.equal(appointment.type, "massas");
  assert.equal(appointment.subtotal, 100);
  assert.equal(appointment.discountAmount, 10);
  assert.equal(appointment.total, 94);
  assert.equal(appointment.people, null);
});

test("rejects appointments missing an idempotency key or valid schedule", () => {
  assert.throws(() => normalizeAppointment({ ...appointmentPayload, externalId: "" }), InputError);
  assert.throws(() => normalizeAppointment({ ...appointmentPayload, date: "2026-02-30" }), InputError);
  assert.throws(() => normalizeAppointment({ ...appointmentPayload, time: "24:00" }), InputError);
});

test("normalizes buffet event requests without inventing pizza items", () => {
  const appointment = normalizeEventBooking({
    externalId: "event-42",
    name: "Cliente Exemplo",
    phone: "11987654321",
    date: "2026-12-10",
    time: "18:30",
    street: "Rua Principal",
    number: "12",
    neighborhood: "Centro",
    paymentForm: "Pix",
    eventDetails: {
      type: "evento",
      age11Plus: 10,
      age6To10: 2,
      age0To5: 1,
      allergies: "Lactose",
      menu: "standard",
      flavors: ["Calabresa", "Margherita"],
      estimatedTotal: 948
    }
  });
  assert.equal(appointment.type, "buffet");
  assert.equal(appointment.people, 13);
  assert.deepEqual(appointment.pizzas, []);
  assert.equal(appointment.total, 948);
  assert.equal(appointment.deposit, 0);
  assert.deepEqual(appointment.eventDetails.flavors, ["Calabresa", "Margherita"]);
});

test("rejects event requests with incomplete contact or guest data", () => {
  const event = {
    externalId: "event-43",
    name: "Cliente Exemplo",
    phone: "11987654321",
    date: "2026-12-10",
    time: "18:30",
    street: "Rua Principal",
    number: "12",
    neighborhood: "Centro",
    eventDetails: {
      type: "evento",
      age11Plus: 1,
      age6To10: 0,
      age0To5: 0,
      allergies: "nenhuma",
      menu: "chef",
      flavors: [],
      estimatedTotal: null
    }
  };
  assert.throws(() => normalizeEventBooking({ ...event, phone: "" }), InputError);
  assert.throws(() => normalizeEventBooking({
    ...event,
    eventDetails: { ...event.eventDetails, age11Plus: -1 }
  }), InputError);
  assert.throws(() => normalizeAppointment({ ...appointmentPayload, pizzas: [] }), InputError);
});

test("validates feedback ratings and menu price", () => {
  assert.equal(normalizeFeedback({ externalId: "feedback-1", rating: 5 }).rating, 5);
  assert.throws(() => normalizeFeedback({ externalId: "feedback-2", rating: 6 }), InputError);
  assert.equal(normalizeMenu({
    id: "flavor-1",
    name: "Muçarela",
    price: 50
  }).price, 50);
  assert.throws(() => normalizeMenu({ id: "flavor-2", name: "Teste", price: -1 }), InputError);
});
