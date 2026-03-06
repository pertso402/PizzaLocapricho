// ===== CAMADA DE PERSISTÊNCIA =====
// Usa localStorage para persistência + BroadcastChannel para tempo real

const DB_KEY = 'locapricho_pedidos';
const COUNTER_KEY = 'locapricho_counter';
const CHANNEL_NAME = 'locapricho_orders';

const DB = {
    channel: typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null,

    // Gera próximo número de pedido
    nextOrderNumber() {
        const current = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10);
        const next = current + 1;
        localStorage.setItem(COUNTER_KEY, next);
        return next;
    },

    // Salva novo pedido
    saveOrder(orderData) {
        const orders = this.getAllOrders();
        const order = {
            ...orderData,
            id: this.nextOrderNumber(),
            createdAt: new Date().toISOString(),
            status: 'novo', // novo | preparo | finalizado
        };
        orders.push(order);
        localStorage.setItem(DB_KEY, JSON.stringify(orders));

        // Broadcast para outras abas (painel)
        if (this.channel) {
            this.channel.postMessage({ type: 'NEW_ORDER', order });
        }

        return order;
    },

    // Atualiza status de pedido
    updateOrderStatus(orderId, status) {
        const orders = this.getAllOrders();
        const idx = orders.findIndex(o => o.id === orderId);
        if (idx !== -1) {
            orders[idx].status = status;
            localStorage.setItem(DB_KEY, JSON.stringify(orders));
            if (this.channel) {
                this.channel.postMessage({ type: 'UPDATE_ORDER', order: orders[idx] });
            }
        }
    },

    // Retorna todos os pedidos
    getAllOrders() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
        } catch {
            return [];
        }
    },

    // Escuta por novos pedidos (usado no painel)
    onNewOrder(callback) {
        if (this.channel) {
            this.channel.addEventListener('message', (e) => {
                callback(e.data);
            });
        }
        // Fallback: polling a cada 3s
        let lastCount = this.getAllOrders().length;
        setInterval(() => {
            const orders = this.getAllOrders();
            if (orders.length !== lastCount) {
                lastCount = orders.length;
                const newest = orders[orders.length - 1];
                callback({ type: 'NEW_ORDER', order: newest });
            }
        }, 3000);
    },
};
