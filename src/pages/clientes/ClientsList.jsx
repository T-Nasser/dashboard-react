import React from "react";
import Loading from "../../components/Loading";
import Card from "../../components/layout/Card/Card";
import Table from "../../components/layout/Table/Table";
import clientesService from "../../services/clientesService";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import SearchInput from "../../components/ui/SearchInput";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { BsPencilFill, BsTrashFill } from "react-icons/bs";

const ClientsList = () => {
  const [loading, setLoading] = React.useState(true);
  const [clientes, setClientes] = React.useState([]);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [clienteId, setClienteId] = React.useState(null);
  const [search, setSearch] = React.useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);

      const response = await clientesService.delete(clienteId);
      const { message } = response;

      toast.success(message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setModalOpen(false);
      carregarLista();
    }
  };

  // Função para carregar registros da tabela
  const carregarLista = async (busca) => {
    try {
      setLoading(true);
      const dados = busca
        ? await clientesService.getBySearch(busca)
        : await clientesService.getAll();
        console.log(dados)
      if (dados === null) {
        setClientes([]);
        toast.info("Nenhum registro encontrado");
      } else {
        setClientes(dados.data);
      }
    } catch (error) {
      setClientes([]);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    const timer = setTimeout(() => {
      carregarLista(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const columns = [
    {
      header: "Código",
      accessor: "ID_CLIENTE",
    },
    {
      header: "Dados Pessoais",
      accessor: "NOME",
      render: (row) => (
        <div>
          {row.NOME}<br />
          <span className="text-gray-400 font-bold text-sm">WhatsApp: {row.WHATSAPP}</span> <br />
          <span className="text-gray-400 font-bold text-sm">Email: {row.EMAIL}</span>
        </div>
      )
    },
    {
      header: "CPF",
      accessor: "CPF",
    },
    {
      header: "Endereço",
      accessor: "ENDERECO",
      render: (row) => (
        <div>
          {row.ENDERECO.LOGRADOURO}, {row.ENDERECO.NUMERO}<br />
          <span className="text-gray-400 font-bold text-sm">Bairro: {row.ENDERECO.BAIRRO}</span> <br />
          <span className="text-gray-400 font-bold text-sm">Cidade: {row.ENDERECO.CIDADE}, {row.ENDERECO.ESTADO}</span>
        </div>
      )
    },
    {
      header: "Ações",
      accessor: "acoes",
      render: (row) => (
        <div className="flex gap-2">
          <Link to={`/clientes/edit/${row.ID_CLIENTE}`}>
            <Button
              className="
            bg-blue-600
            text-white
            "
            >
              <BsPencilFill />
            </Button>
          </Link>

          <Button
            onClick={() => {
              setClienteId(row.ID_CLIENTE);
              setModalOpen(true);
            }}
            className="
            bg-red-600
            text-white
            "
          >
            <BsTrashFill />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Card title="Lista de Clientes" button="clientes">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar cliente por nome, CPF ou cidade..."
        />
        {loading ? <Loading /> : <Table data={clientes} columns={columns} />}
        <Modal
          open={modalOpen}
          onConfirm={handleDelete}
          onCancel={() => setModalOpen(false)}
        />
      </Card>
    </>
  );
};

export default ClientsList;
