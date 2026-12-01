import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { BsPencilFill, BsTrashFill, BsCamera } from "react-icons/bs";
import React from "react";
import Loading from "../../components/Loading";
import Card from "../../components/layout/Card/Card";
import Table from "../../components/layout/Table/Table";
import productsService from "../../services/productsService";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import SearchInput from "../../components/ui/SearchInput";

const ProductsList = () => {
  const [loading, setLoading] = React.useState(true);
  const [products, setProducts] = React.useState([]);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [productId, setProductId] = React.useState(null);
  const [search, setSearch] = React.useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);

      const response = await productsService.delete(productId);
      const { message } = response;

      localStorage.removeItem(`produto_imagem_${productId}`);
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
        ? await productsService.getBySearch(busca)
        : await productsService.getAll();
      if (dados === null) {
        setProducts([]);
        toast.info("Nenhum registro encontrado");
      } else {
        setProducts(dados.data);
      }
    } catch (error) {
      setProducts([]);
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
      accessor: "ID_PRODUTO",
    },
    {
      header: "Produto",
      accessor: "PRODUTO",
      render: (row) => (
          <div className="flex items-center gap-3">
            {row.IMAGEM ? (
              <img
                src={row.IMAGEM}
                className="w-10 h-10 rounded-md object-cover border border-gray-200 dark:border-gray-700 shrink-0 shadow-sm"
              />
            ) : (
              <div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-500 text-base shrink-0">
                <BsCamera />
              </div>
            )}
            <div>
              <span className="font-medium text-gray-900 dark:text-gray-100">{row.PRODUTO}</span><br />
              <span className="text-gray-400 font-bold text-sm">{row.MARCA?.MARCA} | ID: {row.MARCA?.ID_MARCA}</span>
            </div>
          </div>
      ),
    },
    {
      header: "Preço - QTDE",
      accessor: "PRECO_UNIT",
      render: (row) => (
        <div>
          R$ {row.PRECO_UNIT}<br />
          <span className="text-gray-400 font-bold text-sm">QTDE: {row.QTDE}</span>
        </div>
      )
    },
    {
      header: "Descrição",
      accessor: "DESCRICAO",
    },
    {
      header: "Ações",
      accessor: "acoes",
      render: (row) => (
        <div className="flex gap-2">
          <Link to={`/produtos/edit/${row.ID_PRODUTO}`}>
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
              setProductId(row.ID_PRODUTO);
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
      <Card title="Lista de Produtos" button="produtos">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar produto por Nome, Descrição ou Preço..."
        />
        {loading ? <Loading /> : <Table data={products} columns={columns} />}
        <Modal
          open={modalOpen}
          onConfirm={handleDelete}
          onCancel={() => setModalOpen(false)}
        />
      </Card>
    </>
  );
};

export default ProductsList;
