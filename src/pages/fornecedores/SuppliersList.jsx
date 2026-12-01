import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { BsPencilFill, BsTrashFill } from "react-icons/bs";
import React from "react";
import Loading from "../../components/Loading";
import Card from "../../components/layout/Card/Card";
import Table from "../../components/layout/Table/Table";
import suppliersService from "../../services/suppliersService";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import SearchInput from "../../components/ui/SearchInput";

const ClientsList = () => {
  const [loading, setLoading] = React.useState(true);
  const [suppliers, setSuppliers] = React.useState([]);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [supplierId, setSupplierId] = React.useState(null);
  const [search, setSearch] = React.useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);

      const response = await suppliersService.delete(supplierId);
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
        ? await suppliersService.getBySearch(busca)
        : await suppliersService.getAll();
      if (dados === null) {
        setSuppliers([]);
        toast.info("Nenhum registro encontrado");
      } else {
        setSuppliers(dados.data);
      }
    } catch (error) {
      setSuppliers([]);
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
      accessor: "ID_FORNECEDOR",
    },
    {
      header: "Razão Social",
      accessor: "RAZAO_SOCIAL",
      render: (row) => (
        <div>
          {row.RAZAO_SOCIAL}<br />
          <span className="text-gray-400 font-bold text-sm">{row.NOME_FANTASIA}</span>
        </div>
      )
    },
    {
      header: "CNPJ",
      accessor: "CNPJ",
    },
    {
      header: "Contato",
      accessor: "TELEFONE",
      render: (row) => (
        <div>
          {row.TELEFONE}<br />
          <span className="text-gray-400 font-bold text-sm">{row.EMAIL}</span>
        </div>
      )
    },
    {
      header: "Ações",
      accessor: "acoes",
      render: (row) => (
        <div className="flex gap-2">
          <Link to={`/fornecedores/edit/${row.ID_FORNECEDOR}`}>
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
              setSupplierId(row.ID_FORNECEDOR);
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
      <Card title="Lista de Fornecedores" button="fornecedores">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar fornecedor por Razão Social, Nome Fantasia ou CNPJ..."
        />
        {loading ? <Loading /> : <Table data={suppliers} columns={columns} />}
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
