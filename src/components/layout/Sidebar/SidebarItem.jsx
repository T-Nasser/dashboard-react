// import React from 'react'
import { NavLink } from 'react-router-dom';

const SidebarItem = ({
    to,
    icon: Icon,
    Label
}) => {
    return (
            <NavLink to={to} className={
                ({ isActive}) =>
                `
                flex 
                gap-2
                items-center 
                justify-center md:justify-start 
                text-gray-800 
                text-lg 
                dark:text-gray-50
                px-2
                py-2
                mt-2
                rounded-md 
                font-semibold
                transition-colors
                ${isActive ? 'bg-emerald-200 dark:bg-emerald-800' : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'}
            `}>
                <Icon className='text-xl shrink-0' />
                <span className="hidden md:inline">{Label}</span>
            </NavLink>
    )
}

export default SidebarItem