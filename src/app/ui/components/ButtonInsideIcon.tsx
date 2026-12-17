'use client';
import { ColorScheme } from '@/types/BizInfo';
import React from 'react'

export const ButtonInsideIcon =({ buttontext, showIcon, showText, svgIcon, colorScheme} : 
    {buttontext: String, showIcon: any, showText:any, svgIcon: any, colorScheme: ColorScheme}) => {
    return (
       <div className='flex justify-center items-center'>
            <button className="btn justify-center items-cente" style={{
                backgroundColor: `${colorScheme.primary}`,
                color: `${colorScheme.background}` }}>
                {showIcon?(svgIcon!=null?svgIcon:null):null}
                {showText?buttontext:null}
            </button>
            </div>
    )
}

export default ButtonInsideIcon
