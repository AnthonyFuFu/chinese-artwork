import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountService } from '../../services/account.service';
import { Profile } from './profile';

describe('Profile', () => {
  let component: Profile;
  let fixture: ComponentFixture<Profile>;
  let account: AccountService;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    account = TestBed.inject(AccountService);
    await fixture.whenStable();
  });

  it('should reject invalid input', () => {
    component.form.patchValue({ displayName: '  ', email: 'nope' });
    component.save();
    expect(component.form.invalid).toBe(true);
    expect(account.member().displayName).toBe('李小明');
  });

  it('should save trimmed values and keep them after a reload', () => {
    component.form.patchValue({ displayName: ' 小華 ', email: 'a@example.com' });
    component.save();
    expect(account.member().displayName).toBe('小華');

    TestBed.resetTestingModule();
    expect(TestBed.inject(AccountService).member().displayName).toBe('小華');
  });

  it('should restore saved values on cancel', () => {
    component.form.patchValue({ displayName: '小華' });
    component.cancel();
    expect(component.form.getRawValue().displayName).toBe('李小明');
  });
});
