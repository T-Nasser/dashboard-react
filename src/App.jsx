// import { Routes, Route } from "react-router-dom"
import { Route, Routes } from "react-router-dom";
import ClientsList from "./pages/clientes/ClientsList";
import ClientsForm from "./pages/clientes/ClientsForm";
import SuppliersList from "./pages/fornecedores/SuppliersList";
import SuppliersForm from "./pages/fornecedores/SuppliersForm";
import ProductsForm from "./pages/produtos/ProductsForm";
import ProductsList from "./pages/produtos/ProductsList";
import SalesList from "./pages/vendas/SalesList";
import SalesForm from "./pages/vendas/SalesForm";
import PurchasesList from "./pages/compras/PurchasesList";
import PurchasesForm from "./pages/compras/PurchasesForm";
import { ToastContainer } from "react-toastify";
import Dashboard from "./pages/dashboard/Dashboard";
import Login from "./pages/login/Login";
import MainLayout from "./pages/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <>
      <Routes>
        {/* Rotas para Login */}
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Rotas para Dashboard */}
          <Route path="/" element={<Dashboard />} />
          {/* Rotas para Clientes */}
          <Route path="clientes" element={<ClientsList />} />
          <Route path="clientes/novo" element={<ClientsForm />} />
          <Route path="clientes/edit/:id" element={<ClientsForm />} />
          {/* Rotas para Fornecedores */}
          <Route path="fornecedores" element={<SuppliersList />} />
          <Route path="fornecedores/novo" element={<SuppliersForm />} />
          <Route path="fornecedores/edit/:id" element={<SuppliersForm />} />
          {/* Rotas para Produtos */}
          <Route path="produtos" element={<ProductsList />} />
          <Route path="produtos/novo" element={<ProductsForm />} />
          <Route path="produtos/edit/:id" element={<ProductsForm />} />
          {/* Rotas para Vendas */}
          <Route path="vendas" element={<SalesList />} />
          <Route path="vendas/novo" element={<SalesForm />} />
          <Route path="vendas/edit/:id" element={<SalesForm />} />
          {/* Rotas para Compras */}
          <Route path="compras" element={<PurchasesList />} />
          <Route path="compras/novo" element={<PurchasesForm />} />
          <Route path="compras/edit/:id" element={<PurchasesForm />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}

export default App;
