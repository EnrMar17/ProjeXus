package com.projexus.ProjeXus.dto;

import lombok.Data;
//PARA CAMBIAR LA CONTRASEÑA DEL USUARIO LEGEADO
@Data
public class CambioContrasenaDTO {
    private String correo;
    private String contrasenaActual;
    private String nuevaContrasena;
}
