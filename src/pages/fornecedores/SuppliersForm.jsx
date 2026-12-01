import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import React from "react";
import Card from "../../components/layout/Card/Card";
import suppliersService from "../../services/suppliersService";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";
import Button from "../../components/ui/Button";
import Loading from "../../components/Loading";

const SuppliersForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = React.useState(true);
  const [supplier, setSupplier] = React.useState({
    ID_FORNECEDOR: "",
    RAZAO_SOCIAL: "",
    NOME_FANTASIA: "",
    CNPJ: "",
    TELEFONE: "",
    EMAIL: ""
  });

  React.useEffect(() => {
    // Verifica se é Novo ou Edit
    if (!id) {
      setLoading(false);
      return;
    }
    // Função para carregar registros da tabela
    const carregarForm = async () => {
      const dados = await suppliersService.getByID(id);
      setSupplier({
        ID_FORNECEDOR: dados.data[0]["ID_FORNECEDOR"],
        RAZAO_SOCIAL: dados.data[0]["RAZAO_SOCIAL"],
        NOME_FANTASIA: dados.data[0]["NOME_FANTASIA"],
        CNPJ: dados.data[0]["CNPJ"],
        TELEFONE: dados.data[0]["TELEFONE"],
        EMAIL: dados.data[0]["EMAIL"]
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
        response = await suppliersService.update(id, supplier);
      } else {
        // CREATE - POST
        response = await suppliersService.create(supplier);
      }

      const { message } = response;
      // Redirecionar para lista principal
      navigate("/fornecedores");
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
        <Card title="Informações de Fornecedores">
          <form
            onSubmit={handleSubmit}
            className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 "
          >
            {/* Razão Social */}
            <div>
              <Label for="razao_social" required={true}>
                Razão Social
              </Label>
              <Input
                required={true}
                name="razao_social"
                placeholder="Digite a sua Razão Social completa"
                value={supplier.RAZAO_SOCIAL}
                onChange={(e) =>
                  setSupplier({
                    ...supplier,
                    RAZAO_SOCIAL: e.target.value,
                  })
                }
              />
            </div>

            {/* Nome */}
            <div className="">
              <Label for="nome_fantasia" required={true}>
                Nome Fantasia
              </Label>

              <Input
                required={true}
                name="nome_fantasia"
                placeholder="Digite seu nome fantasia completo"
                value={supplier.NOME_FANTASIA}
                onChange={(e) =>
                  setSupplier({
                    ...supplier,
                    NOME_FANTASIA: e.target.value,
                  })
                }
              />
            </div>

            {/* CNPJ */}
            <div>
              <Label for="cnpj" required={true}>
                CNPJ
              </Label>
              <Input
                required={true}
                name="cnpj"
                placeholder="00.000.000/0000-00"
                mask="99.999.999/9999-99"
                value={supplier.CNPJ}
                onChange={(e) =>
                  setSupplier({
                    ...supplier,
                    CNPJ: e.target.value,
                  })
                }
              />
            </div>

            {/* Telefone */}
            <div>
              <Label for="telefone" required={true}>
                Telefone
              </Label>
              <Input
                required={true}
                name="telefone"
                type="tel"
                placeholder="(00) 00000-0000"
                mask="(99) 99999-9999"
                value={supplier.TELEFONE}
                onChange={(e) =>
                  setSupplier({
                    ...supplier,
                    TELEFONE: e.target.value,
                  })
                }
              />
            </div>

            {/* E-mail */}
            <div>
              <Label for="email" required={true}>
                E-mail
              </Label>
              <Input
                required={true}
                name="email"
                type="email"
                placeholder="seu@email.com"
                value={supplier.EMAIL}
                onChange={(e) =>
                  setSupplier({
                    ...supplier,
                    EMAIL: e.target.value,
                  })
                }
              />
            </div>

            {/* Botões */}
            <div className="md:col-span-2 flex gap-2 pt-2">
              <Link to="/fornecedores">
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

export default SuppliersForm;
