import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BsPlusLg, BsTrashFill, BsCamera, BsXLg } from "react-icons/bs";
import React from "react";
import Card from "../../components/layout/Card/Card";
import purchasesService from "../../services/purchasesService";
import suppliersService from "../../services/suppliersService";
import productsService from "../../services/productsService";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import Loading from "../../components/Loading";

const parsePrice = (valor) => {
  if (typeof valor === "number") return valor;
  if (valor === null || valor === undefined || valor === "") return 0;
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

const formatDateToInput = (dateStr) => {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr.slice(0, 10);
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  }
  return dateStr;
};

const PurchasesForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = React.useState(true);
  const [fornecedoresList, setFornecedoresList] = React.useState([]);
  const [productsList, setProductsList] = React.useState([]);

  const [purchase, setPurchase] = React.useState({
    DATA: new Date().toISOString().split("T")[0],
    FORMA_PGTO: "",
    STATUS: "Pendente",
    FORNECEDOR: {
      ID_FORNECEDOR: "",
      RAZAO_SOCIAL: "",
      NOME_FANTASIA: "",
      CNPJ: "",
    },
    PRODUTOS: [
      {
        ID_PRODUTO: "",
        PRECO_UNIT: "",
        QTDE: 1,
        IMAGEM: "",
      },
    ],
  });

  const formaPgtoOptions = [
    { value: "Pix", label: "Pix" },
    { value: "Débito", label: "Débito" },
    { value: "Crédito", label: "Crédito" },
    { value: "Dinheiro", label: "Dinheiro" },
  ];

  const statusOptions = [
    { value: "Pendente", label: "Pendente" },
    { value: "Finalizado", label: "Finalizado" },
    { value: "Cancelado", label: "Cancelado" },
  ];

  const fornecedoresOptions = fornecedoresList.map((f) => {
    const fId = f.ID_FORNECEDOR ?? f.id_fornecedor;
    const fRazao = f.RAZAO_SOCIAL ?? f.razao_social ?? "";
    const fCnpj = f.CNPJ ?? f.cnpj ?? "";
    return {
      value: String(fId),
      label: fCnpj ? `${fRazao} (${fCnpj})` : fRazao,
    };
  });

  const produtosOptions = productsList.map((p) => {
    const pId = p.ID_PRODUTO ?? p.id_produto;
    const pNome = p.PRODUTO ?? p.produto ?? "";
    const pPreco = p.PRECO_UNIT ?? p.preco_unit ?? 0;
    return {
      value: String(pId),
      label: `${pNome} - ${formatCurrency(pPreco)}`,
    };
  });

  React.useEffect(() => {
    const carregarDados = async () => {
      try {
        setLoading(true);
        const [fornecedoresRes, produtosRes] = await Promise.all([
          suppliersService.getAll(),
          productsService.getAll(),
        ]);

        setFornecedoresList(fornecedoresRes?.data || fornecedoresRes?.DATA || []);
        setProductsList(produtosRes?.data || produtosRes?.DATA || []);

        if (id) {
          const dados = await purchasesService.getByID(id);
          const compra = dados?.data?.[0] || dados?.DATA?.[0];
          if (compra) {
            const fornecedorObj = compra.FORNECEDOR ?? compra.fornecedor ?? {};
            const produtosArr = compra.PRODUTOS ?? compra.produtos ?? [];

            setPurchase({
              DATA: formatDateToInput(compra.DATA ?? compra.data),
              FORMA_PGTO: compra.FORMA_PGTO ?? compra.forma_pgto ?? "",
              STATUS: compra.STATUS ?? compra.status ?? "Pendente",
              FORNECEDOR: {
                ID_FORNECEDOR:
                  fornecedorObj.ID_FORNECEDOR ?? fornecedorObj.id_fornecedor ?? "",
                RAZAO_SOCIAL:
                  fornecedorObj.RAZAO_SOCIAL ?? fornecedorObj.razao_social ?? "",
                NOME_FANTASIA:
                  fornecedorObj.NOME_FANTASIA ?? fornecedorObj.nome_fantasia ?? "",
                CNPJ: fornecedorObj.CNPJ ?? fornecedorObj.cnpj ?? "",
              },
              PRODUTOS:
                Array.isArray(produtosArr) && produtosArr.length > 0
                  ? produtosArr.map((item) => {
                      const pId = item.ID_PRODUTO ?? item.id_produto ?? "";
                      const pNome = item.PRODUTO ?? item.produto ?? "";
                      const pImg =
                        item.IMAGEM ||
                        item.imagem ||
                        localStorage.getItem(`produto_imagem_${pId}`) ||
                        (pNome
                          ? localStorage.getItem(`produto_imagem_${pNome}`)
                          : "") ||
                        "";
                      return {
                        ID_PRODUTO: pId,
                        PRECO_UNIT: parsePrice(
                          item.PRECO_UNIT ?? item.preco_unit ?? 0
                        ),
                        QTDE: Number(item.QTDE ?? item.qtde ?? 1),
                        IMAGEM: pImg,
                      };
                    })
                  : [{ ID_PRODUTO: "", PRECO_UNIT: "", QTDE: 1, IMAGEM: "" }],
            });
          }
        }
      } catch (error) {
        toast.error(error?.message || "Erro ao carregar dados da compra.");
      } finally {
        setLoading(false);
      }
    };

    carregarDados();
  }, [id]);

  const handleFornecedorChange = (e) => {
    const selectedId = e.target.value;
    const fornecedorEncontrado = fornecedoresList.find(
      (f) => String(f.ID_FORNECEDOR ?? f.id_fornecedor) === String(selectedId)
    );

    if (fornecedorEncontrado) {
      setPurchase((prev) => ({
        ...prev,
        FORNECEDOR: {
          ID_FORNECEDOR: Number(
            fornecedorEncontrado.ID_FORNECEDOR ??
              fornecedorEncontrado.id_fornecedor
          ),
          RAZAO_SOCIAL:
            fornecedorEncontrado.RAZAO_SOCIAL ??
            fornecedorEncontrado.razao_social ??
            "",
          NOME_FANTASIA:
            fornecedorEncontrado.NOME_FANTASIA ??
            fornecedorEncontrado.nome_fantasia ??
            "",
          CNPJ: fornecedorEncontrado.CNPJ ?? fornecedorEncontrado.cnpj ?? "",
        },
      }));
    } else {
      setPurchase((prev) => ({
        ...prev,
        FORNECEDOR: {
          ID_FORNECEDOR: "",
          RAZAO_SOCIAL: "",
          NOME_FANTASIA: "",
          CNPJ: "",
        },
      }));
    }
  };

  const handleProdutoSelect = (index, selectedId) => {
    const produtoEncontrado = productsList.find(
      (p) => String(p.ID_PRODUTO ?? p.id_produto) === String(selectedId)
    );
    const nomeProduto =
      produtoEncontrado?.PRODUTO ?? produtoEncontrado?.produto ?? "";
    const imagemSalva = selectedId
      ? produtoEncontrado?.IMAGEM ||
        produtoEncontrado?.imagem ||
        localStorage.getItem(`produto_imagem_${selectedId}`) ||
        (nomeProduto
          ? localStorage.getItem(`produto_imagem_${nomeProduto}`)
          : "") ||
        ""
      : "";

    setPurchase((prev) => {
      const updated = [...prev.PRODUTOS];
      updated[index] = {
        ...updated[index],
        ID_PRODUTO: selectedId ? Number(selectedId) : "",
        PRECO_UNIT: produtoEncontrado
          ? parsePrice(
              produtoEncontrado.PRECO_UNIT ?? produtoEncontrado.preco_unit
            )
          : "",
        IMAGEM: imagemSalva,
      };
      return { ...prev, PRODUTOS: updated };
    });
  };

  const handleProdutoImageChange = (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("A imagem deve possuir no máximo 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setPurchase((prev) => {
        const updated = [...prev.PRODUTOS];
        updated[index] = {
          ...updated[index],
          IMAGEM: base64,
        };
        return { ...prev, PRODUTOS: updated };
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveProdutoImage = (index) => {
    setPurchase((prev) => {
      const updated = [...prev.PRODUTOS];
      updated[index] = {
        ...updated[index],
        IMAGEM: "",
      };
      return { ...prev, PRODUTOS: updated };
    });
  };

  const handleProdutoFieldChange = (index, field, value) => {
    setPurchase((prev) => {
      const updated = [...prev.PRODUTOS];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return { ...prev, PRODUTOS: updated };
    });
  };

  const handleAddProduto = () => {
    setPurchase((prev) => ({
      ...prev,
      PRODUTOS: [
        ...prev.PRODUTOS,
        {
          ID_PRODUTO: "",
          PRECO_UNIT: "",
          QTDE: 1,
          IMAGEM: "",
        },
      ],
    }));
  };

  const handleRemoveProduto = (index) => {
    if (purchase.PRODUTOS.length <= 1) {
      toast.info("A compra precisa ter pelo menos 1 produto.");
      return;
    }

    setPurchase((prev) => ({
      ...prev,
      PRODUTOS: prev.PRODUTOS.filter((_, i) => i !== index),
    }));
  };

  const totalCompra = purchase.PRODUTOS.reduce((acc, item) => {
    const preco = parsePrice(item.PRECO_UNIT);
    const qtde = Number(item.QTDE) || 0;
    return acc + preco * qtde;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!purchase.FORNECEDOR.ID_FORNECEDOR) {
      toast.error("Selecione um fornecedor.");
      return;
    }

    const temProdutoInvalido = purchase.PRODUTOS.some(
      (item) => !item.ID_PRODUTO || Number(item.QTDE) <= 0
    );

    if (temProdutoInvalido) {
      toast.error(
        "Preencha corretamente o produto e a quantidade de todos os itens."
      );
      return;
    }

    setLoading(true);

    try {
      const payload = {
        DATA: purchase.DATA,
        FORMA_PGTO: purchase.FORMA_PGTO,
        STATUS: purchase.STATUS,
        FORNECEDOR: {
          ID_FORNECEDOR: Number(purchase.FORNECEDOR.ID_FORNECEDOR),
          RAZAO_SOCIAL: purchase.FORNECEDOR.RAZAO_SOCIAL,
          NOME_FANTASIA: purchase.FORNECEDOR.NOME_FANTASIA,
          CNPJ: purchase.FORNECEDOR.CNPJ,
        },
        PRODUTOS: purchase.PRODUTOS.map((item) => ({
          ID_PRODUTO: Number(item.ID_PRODUTO),
          PRECO_UNIT: Number(parsePrice(item.PRECO_UNIT).toFixed(2)),
          QTDE: Number(item.QTDE),
        })),
      };

      let response;
      if (id) {
        response = await purchasesService.update(id, payload);
      } else {
        response = await purchasesService.create(payload);
      }

      if (!response) {
        throw new Error("Não foi possível salvar a compra. Verifique a API.");
      }

      const respStatus = response.status ?? response.STATUS;
      if (respStatus === "error") {
        toast.error(response.message || "Erro ao salvar compra.");
        return;
      }

      purchase.PRODUTOS.forEach((item) => {
        if (!item.ID_PRODUTO) return;
        const produtoEncontrado = productsList.find(
          (p) =>
            String(p.ID_PRODUTO ?? p.id_produto) === String(item.ID_PRODUTO)
        );
        const nomeProduto =
          produtoEncontrado?.PRODUTO ?? produtoEncontrado?.produto;

        if (item.IMAGEM) {
          localStorage.setItem(`produto_imagem_${item.ID_PRODUTO}`, item.IMAGEM);
          if (nomeProduto) {
            localStorage.setItem(`produto_imagem_${nomeProduto}`, item.IMAGEM);
          }
        } else {
          localStorage.removeItem(`produto_imagem_${item.ID_PRODUTO}`);
          if (nomeProduto) {
            localStorage.removeItem(`produto_imagem_${nomeProduto}`);
          }
        }
      });

      toast.success(response.message || "Compra salva com sucesso!");
      navigate("/compras");
    } catch (error) {
      toast.error(error?.message || "Erro ao salvar compra.");
    } finally {
      setLoading(false);
    }
  };

  const inputClassName = `
    mt-1 block w-full rounded-lg border border-gray-300 bg-white
    text-gray-900 placeholder-gray-400 px-3 py-2 shadow-sm
    transition-colors
    dark:border-gray-600 dark:bg-gray-800 dark:text-white
    dark:placeholder-gray-400
  `;

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <Card title="Informações de Compras">
          <form
            onSubmit={handleSubmit}
            className="w-full grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Data */}
            <div>
              <Label htmlFor="DATA" required={true}>
                Data da Compra
              </Label>
              <Input
                required={true}
                type="date"
                name="DATA"
                value={purchase.DATA}
                onChange={(e) =>
                  setPurchase((prev) => ({
                    ...prev,
                    DATA: e.target.value,
                  }))
                }
              />
            </div>

            {/* Forma de Pagamento */}
            <div>
              <Label htmlFor="FORMA_PGTO" required={true}>
                Forma de Pagamento
              </Label>
              <Select
                required={true}
                name="FORMA_PGTO"
                value={purchase.FORMA_PGTO}
                onChange={(e) =>
                  setPurchase((prev) => ({
                    ...prev,
                    FORMA_PGTO: e.target.value,
                  }))
                }
                options={formaPgtoOptions}
                placeholder="Selecione a forma de pagamento"
              />
            </div>

            {/* Status */}
            <div>
              <Label htmlFor="STATUS" required={true}>
                Status
              </Label>
              <Select
                required={true}
                name="STATUS"
                value={purchase.STATUS}
                onChange={(e) =>
                  setPurchase((prev) => ({
                    ...prev,
                    STATUS: e.target.value,
                  }))
                }
                options={statusOptions}
                placeholder="Selecione o status"
              />
            </div>

            {/* Fornecedor */}
            <div>
              <Label htmlFor="FORNECEDOR" required={true}>
                Fornecedor
              </Label>
              <Select
                required={true}
                name="FORNECEDOR"
                value={
                  purchase.FORNECEDOR.ID_FORNECEDOR
                    ? String(purchase.FORNECEDOR.ID_FORNECEDOR)
                    : ""
                }
                onChange={handleFornecedorChange}
                options={fornecedoresOptions}
                placeholder="Selecione um fornecedor"
              />
              {purchase.FORNECEDOR.CNPJ && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Razão Social:{" "}
                  <span className="font-medium">
                    {purchase.FORNECEDOR.RAZAO_SOCIAL}
                  </span>{" "}
                  | CNPJ:{" "}
                  <span className="font-medium">{purchase.FORNECEDOR.CNPJ}</span>
                </p>
              )}
            </div>

            {/* Produtos da Compra */}
            <div className="md:col-span-2 mt-2 border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                  Produtos da Compra
                </h4>
                <Button
                  type="button"
                  onClick={handleAddProduto}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 text-sm"
                >
                  <BsPlusLg />
                  Adicionar Produto
                </Button>
              </div>

              <div className="space-y-3">
                {purchase.PRODUTOS.map((item, index) => {
                  const subtotal =
                    parsePrice(item.PRECO_UNIT) * (Number(item.QTDE) || 0);

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                    >
                      {/* Produto */}
                      <div className="md:col-span-5">
                        <Label htmlFor={`produto_${index}`} required={true}>
                          Produto
                        </Label>
                        <Select
                          required={true}
                          name={`produto_${index}`}
                          value={item.ID_PRODUTO ? String(item.ID_PRODUTO) : ""}
                          onChange={(e) =>
                            handleProdutoSelect(index, e.target.value)
                          }
                          options={produtosOptions}
                          placeholder="Selecione um produto"
                        />
                      </div>

                      {/* Preço Unitário */}
                      <div className="md:col-span-3">
                        <Label htmlFor={`PRECO_UNIT_${index}`} required={true}>
                          Preço Unitário (R$)
                        </Label>
                        <input
                          id={`PRECO_UNIT_${index}`}
                          name={`PRECO_UNIT_${index}`}
                          type="number"
                          step="0.01"
                          min="0"
                          readOnly
                          placeholder="0.00"
                          value={item.PRECO_UNIT}
                          className={`${inputClassName} bg-gray-100 dark:bg-gray-700 cursor-not-allowed`}
                        />
                      </div>

                      {/* Quantidade */}
                      <div className="md:col-span-2">
                        <Label htmlFor={`QTDE_${index}`} required={true}>
                          QTDE
                        </Label>
                        <input
                          id={`QTDE_${index}`}
                          name={`QTDE_${index}`}
                          type="number"
                          min="1"
                          step="1"
                          required
                          placeholder="1"
                          value={item.QTDE}
                          onChange={(e) =>
                            handleProdutoFieldChange(
                              index,
                              "QTDE",
                              e.target.value
                            )
                          }
                          className={inputClassName}
                        />
                      </div>

                      {/* Subtotal e Remover */}
                      <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
                        <div className="text-left md:text-right">
                          <span className="block text-xs text-gray-500 dark:text-gray-400">
                            Subtotal
                          </span>
                          <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                            {formatCurrency(subtotal)}
                          </span>
                        </div>

                        <Button
                          type="button"
                          onClick={() => handleRemoveProduto(index)}
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <BsTrashFill />
                        </Button>
                      </div>

                      {/* Imagem do Produto */}
                      <div className="md:col-span-12 flex flex-wrap items-center gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <div className="w-10 h-10 rounded-md overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center shrink-0">
                          {item.IMAGEM ? (
                            <img
                              src={item.IMAGEM}
                              alt={`Produto ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <BsCamera className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                          )}
                        </div>

                        <input
                          type="file"
                          accept="image/*"
                          id={`imagem_produto_${index}`}
                          onChange={(e) => handleProdutoImageChange(index, e)}
                          className="hidden"
                        />

                        <label
                          htmlFor={`imagem_produto_${index}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md cursor-pointer bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        >
                          <BsCamera className="w-4 h-4" />
                          Escolher Imagem
                        </label>

                        {item.IMAGEM && (
                          <button
                            type="button"
                            onClick={() => handleRemoveProdutoImage(index)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-red-600 hover:bg-red-700 text-white transition-colors"
                            title="Remover imagem"
                          >
                            <BsXLg className="w-3.5 h-3.5" />
                            Remover Imagem
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Total da Compra */}
              <div className="mt-4 flex justify-end">
                <div className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100">
                  <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">
                    Total da Compra:
                  </span>
                  <span className="text-lg font-bold">
                    {formatCurrency(totalCompra)}
                  </span>
                </div>
              </div>
            </div>

            {/* Botões */}
            <div className="md:col-span-2 flex gap-2 pt-2">
              <Link to="/compras">
                <Button className="bg-red-600 hover:bg-red-500 text-white">
                  Cancelar
                </Button>
              </Link>

              <Button
                type="submit"
                className="bg-blue-800 hover:bg-blue-900 text-white"
              >
                Enviar
              </Button>
            </div>
          </form>
        </Card>
      )}
    </>
  );
};

export default PurchasesForm;
