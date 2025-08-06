import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

import { User } from '../auth/entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

interface ConnectClients {
  [id: string]: {
    socket: Socket;
    user: User;
  };
}

@Injectable()
export class MessagesWsService {
  private connectClients: ConnectClients = {};
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}
  async registerClient(client: Socket, userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');
    if (!user.isActive) throw new Error('User not active');

    this.checkUserConnection(user);

    this.connectClients[client.id] = {
      socket: client,
      user,
    };
  }

  removeClient(clientId: string) {
    delete this.connectClients[clientId];
  }

  getConnectClients(): string[] {
    // console.log(this.connectClients)
    return Object.keys(this.connectClients);
  }

  getUserFullName(socketId: string) {
    return this.connectClients[socketId].user.fullName;
  }

  //esta funcion puedo implementarla o no dependiendo de la cantidad de conexiones de un usuario que quiera permitir, en este caso solo permito una
  private checkUserConnection(user: User) {
    for (const clientId of Object.keys(this.connectClients)) {
      const connectedClient = this.connectClients[clientId];
      if (connectedClient.user.id === user.id) {
        connectedClient.socket.disconnect();
        break;
      }
    }
  }
}
