import api from './api'

const salesService = {
    getAll: async () => {
        return await api.get(`/vendas/`)
    },
    getByID: async (id) => {
        return await api.get(`/vendas/?id=${id}`)
    },
    getByName: async (produto) => {
        return await api.get(`/vendas/?produto=${produto}`)
    },
    getByCity: async (marca) => {
        return await api.get(`/vendas/?marca=${marca}`)
    },
    getBySearch: async (search) => {
        return await api.get(`/vendas/?search=${search}`)
    },
    create: async (dados) => {
        return await api.post(`/vendas/`, dados)
    },
    update: async (id, dados) => {
        return await api.put(`/vendas/?id=${id}`, dados)
    },
    delete: async (id) => {
        return await api.delete(`/vendas/?id=${id}`)
    },
}

export default salesService