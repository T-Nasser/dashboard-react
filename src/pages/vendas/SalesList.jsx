import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BsPencilFill,
  BsTrashFill,
  BsCamera,
  BsBoxSeamFill,
  BsChevronDown,
  BsChevronUp,
} from "react-icons/bs";
import React from "react";
import Loading from "../../components/Loading";
import Card from "../../components/layout/Card/Card";
import Table from "../../components/layout/Table/Table";
import salesService from "../../services/salesService";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import SearchInput from "../../components/ui/SearchInput";

const parsePrice = (valor) => {
  if (typeof valor === "number") return valor;
  if (!valor) return 0;
  const str = String(valor).replace(/R\$\s?/g, "").trim();
  if (str.includes(",")) {
    return parseFloat(str.replace(/\./g, "").replace(",", ".")) || 0;
  }
  return parseFloat(str) || 0;
};

const formatCurrency = (valor) => {
  return parsePrice(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
};

const parseDateTimestamp = (dateStr) => {
  if (!dateStr) return 0;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split("/").map(Number);
    return new Date(year, month - 1, day).getTime();
  }
  const time = new Date(dateStr).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const getStatusBadgeClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "finalizado" || s === "concluido" || s === "concluído" || s === "pago") {
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
  }
  if (s === "cancelado") {
    return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
  }
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
};

const SalesList = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = React.useState(true);
  const [sales, setSales] = React.useState([]);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [salesId, setSalesId] = React.useState(null);
  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [expandedSales, setExpandedSales] = React.useState({});

  const getIdVenda = (row) => row.ID_VENDA ?? row.id_venda;
  const getProdutosVenda = (row) => {
    const lista = row.PRODUTOS ?? row.produtos;
    return Array.isArray(lista) ? lista : [];
  };

  const calcularTotalVenda = (row) => {
    return getProdutosVenda(row).reduce((total, item) => {
      const preco = parsePrice(item.PRECO_UNIT ?? item.preco_unit);
      const qtde = Number(item.QTDE ?? item.qtde) || 0;
      return total + preco * qtde;
    }, 0);
  };

  const toggleExpand = (idVenda) => {
    setExpandedSales((prev) => ({
      ...prev,
      [idVenda]: !prev[idVenda],
    }));
  };

  const handleDelete = async () => {
    try {
      setLoading(true);

      const response = await salesService.delete(salesId);
      const message = response?.message || "Venda excluída com sucesso!";

      toast.success(message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setModalOpen(false);
      carregarLista(search);
    }
  };

  // Função para carregar registros da tabela
  const carregarLista = async (busca) => {
    try {
      setLoading(true);
      const dados = busca
        ? await salesService.getBySearch(busca)
        : await salesService.getAll();
      if (!dados) {
        setSales([]);
        if (dados === null) {
          toast.info("Nenhum registro encontrado");
        }
      } else {
        const lista = Array.isArray(dados.data) ? [...dados.data] : [];
        lista.sort((a, b) => {
          const dataDiff =
            parseDateTimestamp(b.DATA ?? b.data) -
            parseDateTimestamp(a.DATA ?? a.data);
          if (dataDiff !== 0) return dataDiff;
          return Number(getIdVenda(b) || 0) - Number(getIdVenda(a) || 0);
        });
        setSales(lista);

        // Se houver um id específico vindo pela URL, expande automaticamente
        const idParam = searchParams.get("id");
        if (idParam) {
          setExpandedSales((prev) => ({
            ...prev,
            [idParam]: true,
          }));
        }
      }
    } catch (error) {
      setSales([]);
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

  // Colunas do submenu de produtos seguindo exatamente o layout da aba Produtos
  const productSubColumns = [
    {
      header: "Código",
      accessor: "ID_PRODUTO",
      render: (item) => item.ID_PRODUTO ?? item.id_produto ?? "-",
    },
    {
      header: "Produto",
      accessor: "PRODUTO",
      render: (item) => {
        const idProduto = item.ID_PRODUTO ?? item.id_produto;
        const nomeProduto = item.PRODUTO ?? item.produto ?? "-";
        const marca = item.MARCA ?? item.marca;
        const imagem =
          item.IMAGEM ||
          item.imagem ||
          localStorage.getItem(`produto_imagem_${idProduto}`) ||
          localStorage.getItem(`produto_imagem_${nomeProduto}`);

        return (
          <div className="flex items-center gap-3">
            {imagem ? (
              <img
                src={imagem}
                alt={nomeProduto}
                className="w-10 h-10 rounded-md object-cover border border-gray-200 dark:border-gray-700 shrink-0 shadow-sm"
              />
            ) : (
              <div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-500 text-base shrink-0">
                <BsCamera />
              </div>
            )}
            <div>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {nomeProduto}
              </span>
              <br />
              <span className="text-gray-400 font-bold text-sm">
                {marca?.MARCA ?? marca?.marca ?? "-"} | ID:{" "}
                {marca?.ID_MARCA ?? marca?.id_marca ?? "-"}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      header: "Preço - QTDE",
      accessor: "PRECO_UNIT",
      render: (item) => {
        const preco = item.PRECO_UNIT ?? item.preco_unit ?? 0;
        const qtde = item.QTDE ?? item.qtde ?? 0;
        return (
          <div>
            {formatCurrency(preco)}
            <br />
            <span className="text-gray-400 font-bold text-sm">
              QTDE: {qtde}
            </span>
          </div>
        );
      },
    },
    {
      header: "Descrição",
      accessor: "DESCRICAO",
      render: (item) => item.DESCRICAO ?? item.descricao ?? "-",
    },
  ];

  const columns = [
    {
      header: "Código",
      accessor: "ID_VENDA",
      render: (row) => getIdVenda(row),
    },
    {
      header: "Cliente",
      accessor: "CLIENTES",
      render: (row) => {
        const cliente = row.CLIENTES ?? row.clientes ?? {};
        return (
          <div>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {cliente.NOME ?? cliente.nome ?? "-"}
            </span>
            <br />
            <span className="text-gray-400 font-bold text-sm">
              {cliente.CPF ?? cliente.cpf ?? "-"}
            </span>
          </div>
        );
      },
    },
    {
      header: "Data",
      accessor: "DATA",
      render: (row) => row.DATA ?? row.data ?? "-",
    },
    {
      header: "Total",
      accessor: "TOTAL",
      render: (row) => {
        const total = calcularTotalVenda(row);
        const qtdeItens = getProdutosVenda(row).length;
        return (
          <div>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {formatCurrency(total)}
            </span>
            <br />
            <span className="text-gray-400 font-bold text-sm">
              {qtdeItens} {qtdeItens === 1 ? "produto" : "produtos"}
            </span>
          </div>
        );
      },
    },
    {
      header: "Forma de Pagamento",
      accessor: "FORMA_PGTO",
      render: (row) => row.FORMA_PGTO ?? row.forma_pgto ?? "-",
    },
    {
      header: "Status",
      accessor: "STATUS",
      render: (row) => {
        const status = row.STATUS ?? row.status ?? "-";
        return (
          <span
            className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(
              status
            )}`}
          >
            {status}
          </span>
        );
      },
    },
    {
      header: "Ações",
      accessor: "acoes",
      render: (row) => {
        const idVenda = getIdVenda(row);
        const isOpen = Boolean(expandedSales[idVenda]);

        return (
          <div className="flex items-center gap-2">
            <Button
              onClick={() => toggleExpand(idVenda)}
              className="bg-slate-600 hover:bg-slate-700 text-white flex items-center gap-1.5 text-sm"
            >
              <BsBoxSeamFill />
              {isOpen ? <BsChevronUp /> : <BsChevronDown />}
            </Button>

            <Link to={`/vendas/edit/${idVenda}`}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <BsPencilFill />
              </Button>
            </Link>

            <Button
              onClick={() => {
                setSalesId(idVenda);
                setModalOpen(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <BsTrashFill />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <Card title="Lista de Vendas" button="vendas">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar venda por Cliente, CPF, Data ou Pagamento..."
        />
        {loading ? (
          <Loading />
        ) : (
          <Table
            data={sales}
            columns={columns}
            isRowExpanded={(row) => Boolean(expandedSales[getIdVenda(row)])}
            renderSubRow={(row) => {
              const idVenda = getIdVenda(row);
              const produtosVenda = getProdutosVenda(row);

              return (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <BsBoxSeamFill className="text-blue-600" />
                      Produtos da Venda #{idVenda}
                    </h4>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Total: {formatCurrency(calcularTotalVenda(row))}
                    </span>
                  </div>
                  {produtosVenda.length > 0 ? (
                    <Table
                      data={produtosVenda}
                      columns={productSubColumns}
                      itemsPerPage={null}
                    />
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Nenhum produto relacionado a esta venda.
                    </p>
                  )}
                </div>
              );
            }}
          />
        )}
        <Modal
          open={modalOpen}
          onConfirm={handleDelete}
          onCancel={() => setModalOpen(false)}
        />
      </Card>
    </>
  );
};

export default SalesList;
