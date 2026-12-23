'use strict'
const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('RifflinePC',{
 fullscreen:()=>ipcRenderer.invoke('fullscreen'),
 crates:msg=>ipcRenderer.invoke('crates',msg)
})
