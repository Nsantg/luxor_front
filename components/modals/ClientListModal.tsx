'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import { Key, Edit } from "lucide-react";
import axios from '@/lib/axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import PasswordResetModal from './PasswordResetModal';
import ClientEditModal from './ClientEditModal';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface Client {
  id: string;
  email: string;
  created_at: string;
  info: {
    name: string;
    lastName: string;
    cellphone: string;
  };
}

interface ClientListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ClientListModal({ isOpen, onClose }: ClientListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isSuperUser = session?.user?.role === 'super';

  useEffect(() => {
    const fetchClients = async () => {
      if (!session?.accessToken || !isOpen) return;

      try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/users/clients`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );
        setClients(response.data);
        setFilteredClients(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar los clientes",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchClients();
    }
  }, [isOpen, session?.accessToken, toast]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredClients(clients);
    } else {
      const filtered = clients.filter(client =>
          `${client.info?.name || ''} ${client.info?.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (client.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (client.info?.cellphone || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredClients(filtered);
    }
  }, [searchTerm, clients]);

  const handlePasswordReset = (client: Client) => {
    setSelectedClient(client);
    setIsPasswordResetModalOpen(true);
  };

  const handleEditClick = (client: Client) => {
    setSelectedClient(client);
    setIsEditModalOpen(true);
  };

  const handlePasswordResetComplete = () => {
    toast({
      title: "Contraseña actualizada",
      description: "La contraseña del cliente ha sido actualizada exitosamente.",
    });
  };

  const handleClientUpdated = (updatedClient: Client) => {
    setClients(clients.map(c =>
        c.id === updatedClient.id ? updatedClient : c
    ));
    setIsEditModalOpen(false);
    setSelectedClient(null);
    toast({
      title: "Éxito",
      description: "Cliente actualizado correctamente",
    });
  };

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[1000px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lista de Clientes</DialogTitle>
            </DialogHeader>

            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                    placeholder="Buscar por nombre, email o teléfono..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-[#1a1a1a] border-gray-600 text-white placeholder:text-gray-400 focus:border-luxor-accent"
                />
              </div>
              {searchTerm && (
                  <p className="text-sm text-gray-400 mt-2">
                    Mostrando {filteredClients.length} de {clients.length} clientes
                  </p>
              )}
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando clientes...</p>
                </div>
            ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombres</TableHead>
                      <TableHead>Apellidos</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Celular</TableHead>
                      <TableHead>Fecha de Registro</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClients.map((client) => (
                        <TableRow key={client.id}>
                          <TableCell>{client.info.name}</TableCell>
                          <TableCell>{client.info.lastName}</TableCell>
                          <TableCell>{client.email}</TableCell>
                          <TableCell>{client.info.cellphone}</TableCell>
                          <TableCell>
                            {format(new Date(client.created_at), 'PPP', { locale: es })}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {isSuperUser && (
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                                      onClick={() => handlePasswordReset(client)}
                                  >
                                    <Key className="h-4 w-4 mr-1" />
                                    Cambiar Contraseña
                                  </Button>
                              )}
                              {isSuperUser && (
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-white"
                                      onClick={() => handleEditClick(client)}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Editar
                                  </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                    ))}
                    {filteredClients.length === 0 && !loading && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center">
                            {searchTerm ? 'No se encontraron clientes que coincidan con la búsqueda' : 'No hay clientes registrados'}
                          </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                </Table>
            )}
          </DialogContent>
        </Dialog>

        <PasswordResetModal
            isOpen={isPasswordResetModalOpen}
            onClose={() => setIsPasswordResetModalOpen(false)}
            user={selectedClient}
            userType="client"
            onPasswordReset={handlePasswordResetComplete}
        />

        {isSuperUser && (
            <ClientEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                client={selectedClient}
                onClientUpdated={handleClientUpdated}
            />
        )}
      </>
  );
}