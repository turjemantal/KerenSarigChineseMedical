import { Injectable, NotFoundException } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';
import { AppointmentsDao } from './appointments.dao';
import { Entity, notFoundMessage } from '../common/constants/errors.constants';
import { AppointmentDocument } from './appointment.schema';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { ACTIVE_APPOINTMENT_STATUSES } from '../common/enums/appointment-status.enum';

@Injectable()
export class AppointmentsService {
  constructor(private readonly dao: AppointmentsDao) {}

  create(dto: CreateAppointmentDto): Promise<AppointmentDocument> {
    return this.dao.create(dto);
  }

  findAll(): Promise<AppointmentDocument[]> {
    return this.dao.findAll();
  }

  findByDate(date: string): Promise<AppointmentDocument[]> {
    return this.dao.findByDate(date);
  }

  findBetween(from: string, to: string): Promise<AppointmentDocument[]> {
    return this.dao.findBetween(from, to);
  }

  findByPhone(phone: string): Promise<AppointmentDocument[]> {
    return this.dao.findByPhone(phone);
  }

  findUpcomingActiveByPhone(phone: string, date: string, time: string): Promise<AppointmentDocument[]> {
    return this.dao.findUpcomingActiveByPhone(phone, date, time);
  }

  async cancelForArchive(appointment: AppointmentDocument): Promise<AppointmentDocument | null> {
    if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) return null;
    return this.dao.cancelForArchive(appointment);
  }

  findAppointmentsWithPendingCalendarRemoval(phone: string): Promise<AppointmentDocument[]> {
    return this.dao.findAppointmentsWithPendingCalendarRemoval(phone);
  }

  clearPendingCalendarRemoval(id: string, eventId: string): Promise<void> {
    return this.dao.clearPendingCalendarRemoval(id, eventId);
  }

  async findById(id: string): Promise<AppointmentDocument> {
    if (!isValidObjectId(id)) throw new NotFoundException(notFoundMessage(Entity.Appointment, id));
    const appt = await this.dao.findById(id);
    if (!appt) throw new NotFoundException(notFoundMessage(Entity.Appointment, id));
    return appt;
  }

  findScheduledForDate(date: string): Promise<AppointmentDocument[]> {
    return this.dao.findScheduledForDate(date);
  }

  markReminderSent(id: string): Promise<AppointmentDocument | null> {
    return this.dao.markReminderSent(id);
  }

  autoCompleteScheduledBefore(date: string): Promise<number> {
    return this.dao.autoCompleteScheduledBefore(date);
  }

  async update(id: string, dto: UpdateAppointmentDto): Promise<AppointmentDocument> {
    if (!isValidObjectId(id)) throw new NotFoundException(notFoundMessage(Entity.Appointment, id));
    const appt = await this.dao.update(id, dto);
    if (!appt) throw new NotFoundException(notFoundMessage(Entity.Appointment, id));
    return appt;
  }

  setCalendarEventId(id: string, eventId: string): Promise<AppointmentDocument | null> {
    return this.dao.setCalendarEventId(id, eventId);
  }

  async delete(id: string, archivedAt?: Date): Promise<void> {
    if (!isValidObjectId(id)) throw new NotFoundException(notFoundMessage(Entity.Appointment, id));
    const appt = await this.dao.delete(id, archivedAt);
    if (!appt) throw new NotFoundException(notFoundMessage(Entity.Appointment, id));
  }
}
