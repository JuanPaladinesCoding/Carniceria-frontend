// src/schemas/index.ts
import { z } from 'zod'

export const loginSchema = z.object({
  correo: z.string().email('Correo inválido'),
  contrasena: z.string().min(1, 'La contraseña es requerida')
})

export const registroSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  apellido: z.string().min(1, 'El apellido es requerido'),
  correo: z.string().email('Correo inválido'),
  contrasena: z.string().min(8, 'Mínimo 8 caracteres'),
  telefono: z.string().optional(),
  cedula: z.string().length(10, 'La cédula debe tener 10 dígitos').regex(/^\d+$/, 'Solo números')
})

export const checkoutSchema = z.object({
  nombreCliente: z.string().min(1, 'El nombre es requerido'),
  telefonoCliente: z.string().min(1, 'El teléfono es requerido'),
  direccionEntrega: z.string().optional(),
  zonaEnvioId: z.number().optional(),
  // La franja horaria es obligatoria: el cliente debe elegir en qué bloque
  // quiere recibir el pedido para que la carnicería organice las entregas.
  bloqueHorario: z.string().min(1, 'Selecciona una franja horaria'),
  metodoPago: z.enum(['TARJETA', 'EFECTIVO', 'TRANSFERENCIA', 'CASHBACK', 'MIXTO']),
  cashbackAUtilizar: z.number().min(0).default(0)
})