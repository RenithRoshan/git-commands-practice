'use client';
import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';


type CustomDialogProps = {
    orientation:string,
    title:string,
    isOpen: boolean,
    onclose: () => void,
    titleChildren: any,
    contentChildren: any,
}

const CustomDialog = ({orientation, title,titleChildren, isOpen, onclose, contentChildren }: CustomDialogProps) => {
    return (
        <Dialog 
        PaperProps={{
            sx: {
             width: "100%",
             height: "100%",
            //  width:  ['100%', '80%', '60%'],
            //  height: ['100%', '95%'],
            },
          }}
        open={isOpen} onClose={onclose} fullScreen={true} className='' >
            <DialogTitle  className='m-0 p-0'>{titleChildren}
            </DialogTitle>
            <DialogContent>                
                {contentChildren}
            </DialogContent>
        </Dialog>
    );
};

export default CustomDialog;