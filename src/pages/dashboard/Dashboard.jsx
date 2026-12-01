import React from "react";
import Card from "../../components/layout/Card/Card";
import StatsCard from "../../components/layout/StatsCard/StatsCard";
import { BsFillPeopleFill, BsGift, BsBasket, BsBagFill } from "react-icons/bs";
import clientesService from "../../services/clientesService";
import productsService from "../../services/productsService";
import salesService from "../../services/salesService";
import purchasesService from "../../services/purchasesService";

const Dashboard = () => {
  const [totalClientes, setTotalClientes] = React.useState(0);
  const [totalProdutos, setTotalProdutos] = React.useState(0);
  const [totalVendas, setTotalVendas] = React.useState(0);
  const [totalCompras, setTotalCompras] = React.useState(0);

  const carregarDados = async () => {
    try {
      const clientes = await clientesService.getAll();
      setTotalClientes(clientes?.data.length || 0);

      const produtos = await productsService.getAll();
      setTotalProdutos(produtos?.data.length || 0);

      const vendas = await salesService.getAll();
      setTotalVendas(vendas?.data.length || 0);

      const compras = await purchasesService.getAll();
      setTotalCompras(compras?.data.length || 0);
    } catch (error) {
      console.error(error);
      setTotalClientes(0);
      setTotalProdutos(0);
      setTotalVendas(0);
      setTotalCompras(0);
    }
  };

  React.useEffect(() => {
    carregarDados();
  }, []);

  return (
    <Card title="Dashboard">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Clientes"
          value={totalClientes}
          icon={BsFillPeopleFill}
          color="bg-blue-500"
        />
        <StatsCard
          title="Produtos"
          value={totalProdutos}
          icon={BsGift}
          color="bg-red-500"
        />
        <StatsCard
          title="Compras"
          value={totalCompras}
          icon={BsBagFill}
          color="bg-yellow-500"
        />
        <StatsCard
          title="Vendas"
          value={totalVendas}
          icon={BsBasket}
          color="bg-green-500"
        />
      </div>
    </Card>
  );
};

export default Dashboard;
