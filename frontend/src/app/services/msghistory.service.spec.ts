import { TestBed } from '@angular/core/testing';

import { MsghistoryService } from './msghistory.service';

describe('MsghistoryService', () => {
  let service: MsghistoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MsghistoryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
