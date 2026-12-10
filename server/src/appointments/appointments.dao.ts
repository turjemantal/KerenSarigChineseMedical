import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Appointment, AppointmentDocument } from './appointment.schema';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AppointmentStatus, ACTIVE_APPOINTMENT_STATUSES } from '../common/enums/appointment-status.enum';

@Injectable()
export class AppointmentsDao {
  constructor(@InjectModel(Appointment.name) private model: Model<AppointmentDocument>) {}

  create(dto: CreateAppointmentDto): Promise<AppointmentDocument> {
    return this.model.create(dto);
  }

  findAll(): Promise<AppointmentDocument[]> {
    return this.model.find().sort({ date: 1, time: 1 }).exec();
  }

  // Only ACTIVE (pending/scheduled) appointments occupy a slot — cancelled, rejected,
  // completed and no-show all free it. These two feed the availability calculation, so
  // they must mirror the unique-slot index's partial filter exactly.
  findByDate(date: string): Promise<AppointmentDocument[]> {
    return this.model.find({ date, status: { $in: ACTIVE_APPOINTMENT_STATUSES } }).exec();
  }

  findBetween(from: string, to: string): Promise<AppointmentDocument[]> {
    return this.model
      .find({ date: { $gte: from, $lte: to }, status: { $in: ACTIVE_APPOINTMENT_STATUSES } })
      .exec();
  }

  findByPhone(phone: string): Promise<AppointmentDocument[]> {
    return this.model.find({ phone })
      .select('-cancelledByClientArchiveAt -calendarEventIdsPendingRemoval')
      .sort({ date: 1, time: 1 }).exec();
  }

  findUpcomingActiveByPhone(phone: string, date: string, time: string): Promise<AppointmentDocument[]> {
    return this.model.find({
      phone,
      status: { $in: ACTIVE_APPOINTMENT_STATUSES },
      $or: [{ date: { $gt: date } }, { date, time: { $gt: time } }],
    }).sort({ date: 1, time: 1, _id: 1 }).exec();
  }

  cancelForArchive(appointment: AppointmentDocument): Promise<AppointmentDocument | null> {
    const { _id, phone, date, time, status } = appointment;
    // Move the current event into the removal list in the same write that cancels the appointment.
    return this.model.findOneAndUpdate(
      { _id, phone, date, time, status },
      [
        {
          $set: {
            status: AppointmentStatus.CANCELLED,
            cancelledByClientArchiveAt: new Date(),
            calendarEventIdsPendingRemoval: {
              $cond: [
                {
                  $and: [
                    { $eq: [{ $type: '$googleCalendarEventId' }, 'string'] },
                    { $ne: ['$googleCalendarEventId', ''] },
                  ],
                },
                ['$googleCalendarEventId'],
                [],
              ],
            },
          },
        },
        { $unset: 'googleCalendarEventId' },
      ],
      { new: true },
    ).exec();
  }

  findAppointmentsWithPendingCalendarRemoval(phone: string): Promise<AppointmentDocument[]> {
    return this.model.find({
      phone,
      cancelledByClientArchiveAt: { $ne: null },
      'calendarEventIdsPendingRemoval.0': { $exists: true },
    }).exec();
  }

  async clearPendingCalendarRemoval(id: string, eventId: string): Promise<void> {
    await this.model.updateOne(
      { _id: id, cancelledByClientArchiveAt: { $ne: null }, calendarEventIdsPendingRemoval: eventId },
      { $pull: { calendarEventIdsPendingRemoval: eventId } },
    ).exec();
  }

  findById(id: string): Promise<AppointmentDocument | null> {
    return this.model.findById(id).exec();
  }

  findScheduledForDate(date: string): Promise<AppointmentDocument[]> {
    return this.model.find({
      date,
      status: AppointmentStatus.SCHEDULED,
      reminderSent: false,
    }).exec();
  }

  update(id: string, dto: UpdateAppointmentDto): Promise<AppointmentDocument | null> {
    const movesOrChangesStatus = dto.date !== undefined || dto.time !== undefined || dto.status !== undefined;
    const filter = movesOrChangesStatus ? { _id: id, cancelledByClientArchiveAt: null } : { _id: id };
    return this.model.findOneAndUpdate(filter, dto, { new: true }).exec();
  }

  markReminderSent(id: string): Promise<AppointmentDocument | null> {
    return this.model.findByIdAndUpdate(id, { reminderSent: true }, { new: true }).exec();
  }

  async autoCompleteScheduledBefore(date: string): Promise<number> {
    const result = await this.model
      .updateMany(
        { status: AppointmentStatus.SCHEDULED, date: { $lte: date } },
        { $set: { status: AppointmentStatus.COMPLETED } },
      )
      .exec();
    return result.modifiedCount;
  }

  async setCalendarEventId(id: string, eventId: string): Promise<AppointmentDocument | null> {
    const saved = await this.model.findOneAndUpdate(
      { _id: id, cancelledByClientArchiveAt: null },
      { $set: { googleCalendarEventId: eventId } },
      { new: true },
    ).exec();
    if (saved) return saved;

    return this.model.findOneAndUpdate(
      { _id: id, cancelledByClientArchiveAt: { $ne: null } },
      { $addToSet: { calendarEventIdsPendingRemoval: eventId } },
      { new: true },
    ).exec();
  }

  delete(id: string, archivedAt?: Date): Promise<AppointmentDocument | null> {
    return this.model.findOneAndDelete({
      _id: id,
      cancelledByClientArchiveAt: archivedAt ?? null,
      'calendarEventIdsPendingRemoval.0': { $exists: false },
    }).exec();
  }
}
