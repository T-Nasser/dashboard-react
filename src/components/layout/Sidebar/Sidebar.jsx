// import React from 'react'
import { AiOutlineDashboard } from "react-icons/ai";
import { BsFillPeopleFill, BsBoxSeamFill, BsBasket3Fill, BsBagFill } from "react-icons/bs";
import { FaPeopleCarry } from "react-icons/fa";
import SidebarItem from "./SidebarItem";


const Sidebar = () => {
    return (
        <aside className='w-16 md:w-64 shrink-0 min-h-full bg-gray-50 dark:bg-gray-800 px-2 md:px-4 py-6 md:py-10 z-40 transition-all duration-200'>
            <SidebarItem to="/" icon={AiOutlineDashboard} Label={"Dashboard"} />
            <SidebarItem to="clientes" icon={BsFillPeopleFill} Label={"Clientes"} />
            <SidebarItem to="fornecedores" icon={FaPeopleCarry} Label={"Fornecedores"} />
            <SidebarItem to="produtos" icon={BsBoxSeamFill } Label={"Produtos"} />
            <SidebarItem to="vendas" icon={BsBasket3Fill  } Label={"Vendas"} />
            <SidebarItem to="compras" icon={BsBagFill} Label={"Compras"} />
        </aside>
    )
}

export default Sidebar
