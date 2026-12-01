/* Montagem e impressão de uma comanda individual. */
(function (window) {
  const App = window.App = window.App || {};

  App.Comanda = {
    // Monta os dados da comanda com texto escapado.
    render(item) {
      const utils = App.Utils;
      const eventBooking = item.eventDetails?.type === "evento";
      const totals = eventBooking
        ? { subtotal: Number(item.subtotal) || 0, discount: Number(item.discountAmount) || 0 }
        : App.Agendamentos.calculate(item.pizzas, item.deliveryFee, item.discountType, item.discountValue);
      const discount = item.discountType === "percent"
        ? `${item.discountValue}% (${utils.money(totals.discount)})`
        : utils.money(totals.discount);
      const massas = item.type === "massas";
      const eventItems = eventBooking
        ? `<h2>Detalhes do evento</h2><p><strong>Cardápio:</strong> ${item.eventDetails.menu === "chef" ? "Sabores do Chef" : "Standard"}</p>
          <p><strong>Convidados:</strong> 11+ anos: ${item.eventDetails.age11Plus}; 6 a 10: ${item.eventDetails.age6To10}; 0 a 5: ${item.eventDetails.age0To5}</p>
          <p><strong>Alergias/restrições:</strong> ${utils.escape(item.eventDetails.allergies || "Nenhuma")}</p>
          <p><strong>Sabores:</strong> ${utils.escape(item.eventDetails.flavors.length ? item.eventDetails.flavors.join(", ") : "A combinar com o Chef")}</p>`
        : `<h2>Pizzas</h2><table><thead><tr><th>Sabor</th><th>Tamanho</th><th>Quantidade</th><th>Preço unitário</th><th>Subtotal</th></tr></thead>
        <tbody>${item.pizzas.map(pizza => `<tr><td>${utils.escape(pizza.flavor)}</td><td>${utils.escape(pizza.size)}</td><td>${utils.escape(pizza.quantity)}</td><td>${utils.money(pizza.unitPrice)}</td><td>${utils.money(utils.itemTotal(pizza))}</td></tr>`).join("")}</tbody></table>`;
      const total = eventBooking && item.eventDetails.estimatedTotal == null
        ? "A combinar"
        : utils.money(item.total);
      return `<h1>Mascavo Pizzas — Comanda de ${massas ? "massas para pizzaria" : "buffet agendado"}</h1>
        <p><strong>Cliente:</strong> ${utils.escape(item.name)}</p>
        <p><strong>Telefone:</strong> ${utils.escape(item.phone)}</p>
        <p>${massas ? `<strong>Pedido nº:</strong> ${utils.escape(item.orderNumber)} &nbsp;` : ""}<strong>Data:</strong> ${utils.displayDate(item.date)} &nbsp; <strong>Horário:</strong> ${utils.escape(item.time)}</p>
        <p><strong>Endereço:</strong> ${utils.escape(utils.address(item) || "Não informado")}</p>
        ${eventItems}
        <p><strong>Subtotal:</strong> ${utils.money(totals.subtotal)} · <strong>Taxa:</strong> ${utils.money(item.deliveryFee)} · <strong>Desconto:</strong> ${discount}</p>
        <p><strong>Total:</strong> ${total}${massas
          ? ` · <strong>Pagamento:</strong> ${utils.escape(item.paymentForm || "Pendente")}`
          : ` · <strong>Sinal:</strong> ${utils.money(item.deposit)} · <strong>Restante:</strong> ${utils.money(utils.balance(item))}`}</p>
        <h2>Observações</h2><p>${utils.escape(item.notes || "Nenhuma")}</p>`;
    },
    // Abre a caixa de impressão do navegador.
    print(item) {
      if (!item) return;
      App.Utils.$("#print-root").innerHTML = this.render(item);
      window.print();
    }
  };
})(window);
