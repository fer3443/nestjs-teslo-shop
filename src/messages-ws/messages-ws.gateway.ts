import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { MessagesWsService } from './messages-ws.service';
import { Server, Socket } from 'socket.io';
import { NewMessageDto } from './dto/new-message.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from '../auth/interfaces';

@WebSocketGateway({ cors: true })
export class MessagesWsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() wss: Server;
  constructor(
    private readonly messagesWsService: MessagesWsService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.headers.authentication as string;
    let payload: JwtPayload;

    //!Todo: Se puede manejar con excepcion de nest websocket pero al parecer no esta tan bueno.
    try {
      payload = this.jwtService.verify(token);
      await this.messagesWsService.registerClient(client, payload.id);
    } catch (error) {
      client.disconnect();
      return;
    }

    // console.log({payload})

    this.wss.emit(
      'clients-updated',
      this.messagesWsService.getConnectClients(),
    );
  }

  handleDisconnect(client: Socket) {
    this.messagesWsService.removeClient(client.id);

    this.wss.emit(
      'clients-updated',
      this.messagesWsService.getConnectClients(),
    );
  }

  //message-from-client
  @SubscribeMessage('message-from-client')
  onMessageFromClient(client: Socket, payload: NewMessageDto) {
    //message-from-server

    //! Emite unicamente al cliente
    // client.emit('message-from-server', {
    //   fullName:'Quien?',
    //   message: payload.message || 'sin mensaje'
    // });

    //! Emite a todo el mundo menos al cliente
    // client.broadcast.emit('message-from-server', {
    //   fullName:'Quien?',
    //   message: payload.message || 'sin mensaje'
    // });

    //! Emite a todos, porque el msj es mandando al server
    this.wss.emit('message-from-server', {
      fullName: this.messagesWsService.getUserFullName(client.id),
      message: payload.message || 'sin mensaje',
    });
  }
}
