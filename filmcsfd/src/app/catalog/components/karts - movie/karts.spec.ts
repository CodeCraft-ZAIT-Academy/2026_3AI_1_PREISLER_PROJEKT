import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Karts } from './karts';

describe('Karts', () => {
  let component: Karts;
  let fixture: ComponentFixture<Karts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Karts],
    }).compileComponents();

    fixture = TestBed.createComponent(Karts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
