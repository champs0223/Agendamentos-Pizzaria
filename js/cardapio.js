/* Cardápio inicial e operações para manter sabores e preços. */
(function (window) {
  const App = window.App = window.App || {};
  const initialRows = [
    ["Tradicional", "Muçarela", 58], ["Tradicional", "Calabresa", 62],
    ["Tradicional", "Portuguesa", 66], ["Tradicional", "Marguerita", 64],
    ["Tradicional", "Napolitana", 62], ["Tradicional", "Frango com Catupiry", 68],
    ["Tradicional", "Atum", 68], ["Tradicional", "Abobrinha", 0],
    ["Tradicional", "Alho", 0], ["Tradicional", "Alho poró", 0],
    ["Tradicional", "Americana", 0], ["Tradicional", "Baiana", 0],
    ["Tradicional", "Bauru", 0], ["Tradicional", "Caipira", 0],
    ["Tradicional", "Calabresa com cebola", 0], ["Tradicional", "Milho", 0],
    ["Tradicional", "Mista", 0], ["Tradicional", "Palmito", 0],
    ["Tradicional", "Palmito catupiry", 0], ["Tradicional", "Vegetariana", 0],
    ["Especial", "Bacon", 74], ["Especial", "Caprese", 0],
    ["Especial", "Lombo catupiry", 0], ["Especial", "Peito de peru com catupiry", 0],
    ["Especial", "Rúcula com tomate seco", 0], ["Especial", "Três queijos", 0],
    ["Doce", "Banana", 0], ["Doce", "Banana nevada", 0],
    ["Doce", "Maçã verde", 0], ["Doce", "Morango", 0],
    ["Doce", "Uva verde", 0],
    ["Entrada", "Crostini alecrim", 0], ["Entrada", "Crostini gergelim com toque de limão", 0],
    ["Entrada", "Crostini lemon pepper", 0], ["Entrada", "Crostini parmesão", 0],
    ["Entrada", "Sottiletto abobrinha", 0], ["Entrada", "Sottiletto alecrim", 0],
    ["Entrada", "Sottiletto mortadela", 0], ["Entrada", "Sottiletto rúcula", 0],
    ["Entrada", "Sottiletto três queijos", 0]
  ];
  const configRows = [
    ["config-event-age11", "Evento — 11+ anos (por pessoa)", "Configuração", 79],
    ["config-event-age6-10", "Evento — 6 a 10 anos (por pessoa)", "Configuração", 56],
    ["config-event-age0-5", "Evento — 0 a 5 anos (por pessoa)", "Configuração", 0],
    ["config-event-minimum", "Evento — saída mínima", "Configuração", 948],
    ["config-supply-unit", "Fornecimento — preço por unidade", "Configuração", 48]
  ];
  let items = [];

  // Mantém os itens importados no formato esperado pelo aplicativo.
  function normalize(item) {
    return {
      id: String(item.id || App.Utils.makeId()),
      category: String(item.category || "Tradicional"),
      name: String(item.name || ""),
      price: Math.max(0, Number(item.price) || 0),
      available: item.available !== false
    };
  }

  App.Cardapio = {
    normalize,
    init(saved = []) {
      items = Array.isArray(saved)
        ? saved.filter(item => item && item.id).map(normalize)
        : [];
    },
    // Cria os itens padrão com identificadores novos.
    initial() {
      return [
        ...initialRows.map(([category, name, price]) => ({
          id: App.Utils.makeId(), category, name, price, available: true
        })),
        ...configRows.map(([id, name, category, price]) => ({
          id, category, name, price, available: true
        }))
      ];
    },
    // Retorna uma cópia dos sabores cadastrados.
    getAll() { return [...items]; },
    // Localiza um sabor pelo identificador.
    find(id) { return items.find(item => item.id === id); },
    // Substitui todo o cardápio, por exemplo, durante a importação.
    async replace(nextItems) {
      const next = nextItems.map(normalize);
      try {
        await App.Api.saveMenu(next);
        items = next;
      } catch (error) {
        App.Utils.toast(`Não foi possível salvar o cardápio: ${error.message}`);
        return false;
      }
      return true;
    },
    // Insere ou atualiza um sabor.
    async save(item) {
      const next = items.some(entry => entry.id === item.id)
        ? items.map(entry => entry.id === item.id ? item : entry)
        : [...items, item];
      return this.replace(next);
    },
    async toggle(id) {
      return this.replace(items.map(item => item.id === id ? { ...item, available: !item.available } : item));
    },
    async remove(id) {
      return this.replace(items.filter(item => item.id !== id));
    },
    async restore() {
      return this.replace(this.initial());
    }
  };
})(window);
