class SchedulingError(Exception):
    pass


class SlotNotFoundError(SchedulingError):
    pass


class SlotAlreadyBookedError(SchedulingError):
    pass


class SlotLockError(SchedulingError):
    pass
