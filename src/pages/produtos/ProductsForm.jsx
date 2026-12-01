import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import React from "react";
import Card from "../../components/layout/Card/Card";
import productsService from "../../services/productsService";
import marcasService from "../../services/marcasService";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import Loading from "../../components/Loading";
import Textarea from "../../components/ui/Textarea";
import ImageUpload from "../../components/ui/ImageUpload";

const ProductsForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = React.useState(true);
  const [products, setProducts] = React.useState({
    ID_PRODUTO: "",
    PRODUTO: "",
    DESCRICAO: "",
    PRECO_UNIT: "",
    QTDE: "",
    MARCA: {
      ID_MARCA: "",
      MARCA: "",
    },
    IMAGEM: "",
  });
  const [marcas, setMarcas] = React.useState([]);

  // Função para carregar as Marcas
  const carregarMarcas = async () => {
    const dados = await marcasService.getAll();
    setMarcas(dados.data);
  };

  const marcasOptions = marcas.map((item) => ({
    value: item.ID_MARCA,
    label: item.MARCA,
  }));

  React.useEffect(() => {
    // Carregar marcas
    carregarMarcas();
    // Verifica se é Novo ou Edit
    if (!id) {
      setLoading(false);
      return;
    }
    // Função para carregar registros da tabela
    const carregarForm = async () => {
      const dados = await productsService.getByID(id);
      const imagemSalva =
        dados.data[0]["IMAGEM"] ||
        localStorage.getItem(`produto_imagem_${id}`) ||
        localStorage.getItem(`produto_imagem_${dados.data[0]["PRODUTO"]}`) ||
        "";

      setProducts({
        ID_PRODUTO: dados.data[0]["ID_PRODUTO"],
        PRODUTO: dados.data[0]["PRODUTO"],
        DESCRICAO: dados.data[0]["DESCRICAO"],
        PRECO_UNIT: dados.data[0]["PRECO_UNIT"],
        QTDE: dados.data[0]["QTDE"],
        MARCA: {
          ID_MARCA: dados.data[0]["MARCA"]["ID_MARCA"],
          MARCA: dados.data[0]["MARCA"]["MARCA"],
        },
        IMAGEM: dados.data[0]["IMAGEM"],
      });
      // console.log("Cliente => ", dados.data);
      setLoading(false);
    };
    carregarForm();
  }, []);

  const handleSubmit = async (e) => {
    // Desativar função de mudar de página ao clicar no Salvar
    e.preventDefault();
    setLoading(true);

    try {
      let response;
      // Se tiver variável ID, significa UPDATE
      if (id) {
        // UPDATE - PUT
        response = await productsService.update(id, products);
        if (products.IMAGEM) {
          localStorage.setItem(`produto_imagem_${id}`, products.IMAGEM);
          localStorage.setItem(
            `produto_imagem_${products.PRODUTO}`,
            products.IMAGEM,
          );
        } else {
          localStorage.removeItem(`produto_imagem_${id}`);
          localStorage.removeItem(`produto_imagem_${products.PRODUTO}`);
        }
      } else {
        // CREATE - POST
        response = await productsService.create(products);
        const createdId = response?.id || response?.data?.id;
        if (products.IMAGEM) {
          if (createdId) {
            localStorage.setItem(
              `produto_imagem_${createdId}`,
              products.IMAGEM,
            );
          }
          localStorage.setItem(
            `produto_imagem_${products.PRODUTO}`,
            products.IMAGEM,
          );
        }
      }

      const { message } = response;
      // Redirecionar para lista principal
      navigate("/produtos");
      // Exibir mensagem de sucesso
      toast.success(message);
    } catch (error) {
      // Exibir mensagem de erro
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <Card title="Informações de Produtos">
          <form
            onSubmit={handleSubmit}
            className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 "
          >
            {/* Produto */}
            <div>
              <Label for="produto" required={true}>
                Produto
              </Label>
              <Input
                required={true}
                name="produto"
                placeholder="Digite o nome do seu produto"
                value={products.PRODUTO}
                onChange={(e) =>
                  setProducts({
                    ...products,
                    PRODUTO: e.target.value,
                  })
                }
              />
            </div>

            {/* Imagem do Produto */}
            <div className="flex flex-col items-center justify-center md:row-span-2">
              <Label>Imagem do Produto</Label>
              <div className="mt-1">
                <ImageUpload
                  value={products.IMAGEM}
                  onChange={(img) =>
                    setProducts((prev) => ({
                      ...prev,
                      IMAGEM: img,
                    }))
                  }
                />
              </div>
            </div>

            {/* Marca */}
            <div>
              <Label for="marca" required={true}>
                Marcas
              </Label>
              <Select
                required
                name="marca"
                value={products.MARCA.ID_MARCA}
                onChange={(e) =>
                  setProducts({
                    ...products,
                    MARCA: {
                      ...products.MARCA,
                      ID_MARCA: e.target.value,
                    },
                  })
                }
                options={marcasOptions}
                placeholder="Selecione uma marca"
              />
            </div>

            {/* Descrição */}
            <div className="col-span-2">
              <Label for="descricao" required={true}>
                Descrição
              </Label>

              <Textarea
                required={true}
                id="descricao"
                name="descricao"
                placeholder="Digite a descrição do seu produto"
                value={products.DESCRICAO}
                onChange={(e) => {
                  setProducts({
                    ...products,
                    DESCRICAO: e.target.value,
                  });
                }}
                rows={5}
                maxLength={500}
              />
            </div>

            {/* Preço Unitário */}
            <div>
              <Label for="preco_unit" required={true}>
                Preço Unitário
              </Label>
              <Input
                required={true}
                name="preco_unit"
                placeholder="R$ 1.000,00"
                mask={"money"}
                value={products.PRECO_UNIT}
                onChange={(e) =>
                  setProducts({
                    ...products,
                    PRECO_UNIT: e.target.value,
                  })
                }
              />
            </div>

            {/* Quantidade */}
            <div>
              <Label for="qtde" required={true}>
                Quantidade
              </Label>
              <Input
                required={true}
                name="qtde"
                type="number"
                placeholder="000"
                mask="999"
                value={products.QTDE}
                onChange={(e) =>
                  setProducts({
                    ...products,
                    QTDE: e.target.value,
                  })
                }
              />
            </div>

            {/* Botões */}
            <div className="md:col-span-2 flex gap-2 pt-2">
              <Link to="/produtos">
                <Button
                  className="
                            bg-red-600
                            hover:bg-red-500
                            text-white
                            "
                >
                  Cancelar
                </Button>
              </Link>

              <Button
                type="submit"
                className="
                            bg-blue-800
                            hover:bg-blue-900
                            text-white
                        "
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

export default ProductsForm;
