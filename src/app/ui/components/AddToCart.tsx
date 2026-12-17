'use client';
import { ColorScheme } from '@/types/BizInfo';
import React from 'react'

interface ButtonProps {
    buttontext: String, 
    showIcon: any, 
    showText:any, 
    svgIcon: any, 
    colorScheme: ColorScheme
    onClick: ()=>void;
  }

export const AddToCart =({ buttontext, showIcon, showText, svgIcon, colorScheme, onClick}: ButtonProps) => {
    return (
       <div className='flex justify-center items-center'>
            <button className="btn justify-center items-cente" style={{
                backgroundColor: `${colorScheme.primary}`,
                color: `${colorScheme.background}` }}                
                onClick={onClick}>
                {showIcon?(svgIcon!=null?svgIcon:null):null}
                {showText?buttontext:null}
                
            </button>
            </div>
    )
}

export default AddToCart
